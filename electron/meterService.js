/**
 * 智能表具通信服务
 * 支持TAS-LAN-869网关的TCP/Modbus RTU通信
 * 
 * V1.0版本核心逻辑（已验证能正常工作）
 */

const net = require('net');
const fs = require('fs');
const path = require('path');

// 日志目录
const logDir = path.join(require('os').homedir(), 'DBL出租房管理系统', 'logs');
try {
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
} catch (e) {}

// 日志文件
const logFile = path.join(logDir, 'meter-service.log');
function debug(...args) {
  const timestamp = new Date().toISOString();
  const message = `[${timestamp}] ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')}`;
  console.log(message);
  try {
    fs.appendFileSync(logFile, message + '\n');
  } catch (e) {}
}

// 连接缓存
const connections = new Map();

/**
 * 计算Modbus CRC16
 */
function calculateCRC16(buffer) {
  let crc = 0xFFFF;
  for (let i = 0; i < buffer.length; i++) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j++) {
      if (crc & 0x0001) {
        crc = (crc >> 1) ^ 0xA001;
      } else {
        crc >>= 1;
      }
    }
  }
  return crc;
}

/**
 * 构建Modbus RTU读取帧
 */
function buildReadFrame(slaveAddr, funcCode, startAddr, quantity) {
  const frame = Buffer.alloc(8);
  frame.writeUInt8(slaveAddr, 0);
  frame.writeUInt8(funcCode, 1);
  frame.writeUInt16BE(startAddr, 2);
  frame.writeUInt16BE(quantity, 4);

  const crc = calculateCRC16(frame.slice(0, 6));
  frame.writeUInt16LE(crc, 6);

  return frame;
}

/**
 * 解析Modbus RTU响应
 */
function parseModbusResponse(data) {
  if (!data || data.length < 5) {
    return null;
  }

  const slaveAddr = data[0];
  const funcCode = data[1];

  // 异常响应
  if (funcCode & 0x80) {
    const exceptionCode = data[2];
    const errorMessages = {
      0x01: '非法功能码',
      0x02: '非法数据地址',
      0x03: '非法数据值',
      0x04: '从站故障'
    };
    return {
      success: false,
      error: true,
      slaveAddr,
      exceptionCode,
      message: errorMessages[exceptionCode] || `未知错误(0x${exceptionCode.toString(16).padStart(2, '0')})`
    };
  }

  // 功能码03/04响应
  if (funcCode === 0x03 || funcCode === 0x04) {
    const byteCount = data[2];
    if (data.length < 3 + byteCount + 2) {
      return null;
    }

    const registerData = data.slice(3, 3 + byteCount);

    const registers = [];
    for (let i = 0; i < byteCount; i += 2) {
      if (i + 1 < registerData.length) {
        registers.push(registerData.readUInt16BE(i));
      }
    }

    const result = {
      success: true,
      slaveAddr,
      funcCode,
      byteCount,
      registers,
      registerDataHex: registerData.toString('hex').toUpperCase().match(/.{1,2}/g).join(' ')
    };

    if (byteCount >= 4) {
      const rawValue = registerData.readUInt32BE(0);
      result.waterM3 = Number((rawValue * 0.01).toFixed(2));
      result.electricKwh = Number((rawValue * 0.01).toFixed(2));
      result.rawValue = rawValue;
    }

    return result;
  }

  return null;
}

/**
 * 获取或创建TCP连接（V1.0版本逻辑）
 */
async function getConnection(host, port, timeout = 5000) {
  const key = `${host}:${port}`;

  // 复用现有连接
  if (connections.has(key)) {
    const conn = connections.get(key);
    if (conn.connected) {
      debug(`复用现有连接 ${key}`);
      return conn;
    }
    connections.delete(key);
  }

  return new Promise((resolve, reject) => {
    debug(`创建新连接 ${key}...`);
    const socket = new net.Socket();
    const conn = {
      socket,
      connected: false,
      lastActive: null
    };

    const timer = setTimeout(() => {
      socket.destroy();
      connections.delete(key);
      reject(new Error('连接超时'));
    }, timeout);

    socket.connect(port, host, () => {
      clearTimeout(timer);
      conn.connected = true;
      conn.lastActive = new Date();
      connections.set(key, conn);
      debug(`已连接到 ${host}:${port}`);
      resolve(conn);
    });

    socket.on('error', (err) => {
      clearTimeout(timer);
      conn.connected = false;
      connections.delete(key);
      reject(new Error(`连接错误: ${err.message}`));
    });

    socket.on('close', () => {
      conn.connected = false;
      connections.delete(key);
      debug(`连接已关闭 ${host}:${port}`);
    });

    socket.setTimeout(30000);
    socket.on('timeout', () => {
      socket.destroy();
      connections.delete(key);
      reject(new Error('连接超时'));
    });
  });
}

/**
 * 读取表具数据（V1.0版本核心逻辑）
 * 
 * 根据对话记录，V1.0版本能正常读取水表和电表
 * 核心特点：
 * 1. 使用连接缓存复用TCP连接
 * 2. 只发送Modbus RTU帧
 * 3. 只用功能码0x03
 * 4. 新连接建立后等待100ms让网关准备好
 */
async function readMeter(options) {
  const {
    host,
    port = 8899,
    slaveId = 1,
    startAddr = 0x0000,
    quantity = 2,
    timeout = 5000
  } = options;

  debug('=== 开始读取表具 ===');
  debug('配置:', { host, port, slaveId, startAddr, quantity, timeout });

  let conn = null;
  let timeoutId = null;

  try {
    // 尝试建立连接
    try {
      conn = await getConnection(host, port, timeout);
      // 关键：新连接建立后等待100ms让网关准备好
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (connError) {
      debug(`连接失败:`, connError.message);
      return {
        success: false,
        error: connError.message || '连接失败'
      };
    }

    // 构建Modbus RTU读取帧
    const frame = buildReadFrame(slaveId, 0x03, startAddr, quantity);
    const frameHex = frame.toString('hex').toUpperCase().match(/.{1,2}/g).join(' ');

    debug(`发送Modbus RTU帧: ${frameHex}`);

    // 创建读取Promise
    const readPromise = new Promise((resolve, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error('读取超时'));
      }, timeout);

      const onData = (data) => {
        clearTimeout(timeoutId);
        conn.socket.off('data', onData);
        conn.socket.off('error', onError);
        conn.lastActive = new Date();

        const dataHex = data.toString('hex').toUpperCase().match(/.{1,2}/g).join(' ');
        debug(`收到响应: ${dataHex}`);

        const result = parseModbusResponse(data);
        if (result) {
          resolve(result);
        } else {
          reject(new Error('响应数据格式异常'));
        }
      };

      const onError = (err) => {
        clearTimeout(timeoutId);
        conn.socket.off('data', onData);
        conn.socket.off('error', onError);
        reject(new Error(`通信错误: ${err.message}`));
      };

      conn.socket.on('data', onData);
      conn.socket.on('error', onError);
      conn.socket.write(frame);
    });

    const result = await readPromise;
    debug(`读取成功:`, result);
    return result;

  } catch (error) {
    debug(`读取失败:`, error.message);
    return {
      success: false,
      error: error.message || '读取失败'
    };
  }
}

/**
 * 检查连接状态
 */
async function checkConnection(host, port, timeout = 3000) {
  debug('=== 检查连接 ===', { host, port, timeout });
  try {
    const conn = await getConnection(host, port, timeout);
    return {
      success: true,
      connected: conn.connected,
      lastActive: conn.lastActive
    };
  } catch (error) {
    return {
      success: false,
      connected: false,
      error: error.message || '连接失败'
    };
  }
}

/**
 * 关闭所有连接
 */
function closeAllConnections() {
  try {
    for (const [key, conn] of connections) {
      if (conn.socket) {
        try {
          conn.socket.destroy();
        } catch (err) {
          debug(`关闭连接 ${key} 失败:`, err.message);
        }
      }
    }
    connections.clear();
    debug('已关闭所有连接');
    return { success: true };
  } catch (error) {
    debug('关闭连接时出错:', error.message);
    return { success: false, error: error.message };
  }
}/**
 * 预热连接（提前建立连接，减少第一次读取延迟）
 */
async function warmupConnection(host, port) {
  const key = `${host}:${port}`;
  if (connections.has(key)) {
    const conn = connections.get(key);
    if (conn.connected) {
      debug(`连接已预热: ${key}`);
      return;
    }
  }

  try {
    debug(`预热连接: ${key}`);
    await getConnection(host, port, 3000);
    debug(`预热成功: ${key}`);
  } catch (err) {
    debug(`预热失败: ${key} - ${err.message}`);
  }
}

/**
 * 导出函数
 */
module.exports = {
  readMeter,
  checkConnection,
  closeAllConnections,
  warmupConnection,
  buildReadFrame,
  parseModbusResponse
};
