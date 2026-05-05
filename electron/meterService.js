/**
 * 智能表具通信服务
 * 支持TAS-LAN-869网关的TCP/Modbus RTU通信
 */

const net = require('net');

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
 * @param {number} slaveAddr - 从站地址
 * @param {number} funcCode - 功能码 (0x03或0x04)
 * @param {number} startAddr - 起始寄存器地址
 * @param {number} quantity - 寄存器数量
 * @returns {Buffer} Modbus RTU帧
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
 * @param {Buffer} data - 响应数据
 * @returns {Object|null} 解析结果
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

  // 功能码03/04响应（读保持寄存器/读输入寄存器）
  if (funcCode === 0x03 || funcCode === 0x04) {
    const byteCount = data[2];
    if (data.length < 3 + byteCount + 2) {
      return null; // 数据不完整
    }

    const registerData = data.slice(3, 3 + byteCount);
    
    // 解析寄存器值（大端序）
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
      result.waterM3 = Math.round(rawValue * 0.01 * 100) / 100;
      result.rawValue = rawValue;
    }

    return result;
  }

  if (funcCode === 0x04) {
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
      result.waterM3 = Math.round(rawValue * 0.01 * 100) / 100;
      result.rawValue = rawValue;
    }

    return result;
  }

  return null;
}

/**
 * 获取或创建TCP连接
 */
async function getConnection(host, port, timeout = 5000) {
  const key = `${host}:${port}`;
  
  if (connections.has(key)) {
    const conn = connections.get(key);
    if (conn.connected) {
      return conn;
    }
    connections.delete(key);
  }

  return new Promise((resolve, reject) => {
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
      console.log(`[MeterService] 已连接到 ${host}:${port}`);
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
      console.log(`[MeterService] 连接已关闭 ${host}:${port}`);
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
 * 读取水表数据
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

  let conn = null;
  let timeoutId = null;

  try {
    // 尝试建立连接
    try {
      conn = await getConnection(host, port, timeout);
    } catch (connError) {
      console.error(`[MeterService] 连接失败:`, connError.message);
      return {
        success: false,
        error: connError.message || '连接失败'
      };
    }

    // 构建Modbus读取帧
    const frame = buildReadFrame(slaveId, 0x03, startAddr, quantity);
    
    console.log(`[MeterService] 发送Modbus帧: ${frame.toString('hex').toUpperCase().match(/.{1,2}/g).join(' ')}`);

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
        
        console.log(`[MeterService] 收到响应: ${data.toString('hex').toUpperCase().match(/.{1,2}/g).join(' ')}`);
        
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
    return result;

  } catch (error) {
    console.error(`[MeterService] 读取失败:`, error.message);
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
          console.error(`[MeterService] 关闭连接 ${key} 失败:`, err.message);
        }
      }
    }
    connections.clear();
    console.log('[MeterService] 已关闭所有连接');
    return { success: true };
  } catch (error) {
    console.error('[MeterService] 关闭连接时出错:', error.message);
    return { success: false, error: error.message };
  }
}

module.exports = {
  readMeter,
  checkConnection,
  closeAllConnections,
  buildReadFrame,
  parseModbusResponse
};
