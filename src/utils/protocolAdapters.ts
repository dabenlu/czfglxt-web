// 协议适配器系统
import { SmartMeter } from '../types';

// 电表读数接口
interface MeterReadingResult {
  value: number;
  timestamp: string;
  success: boolean;
  error?: string;
  waterM3?: number;
  electricKwh?: number;
  rawValue?: number;
  rawData?: string;
}

// 表具状态接口
interface MeterStatusResult {
  status: 'online' | 'offline' | 'error';
  timestamp: string;
  message?: string;
}

// 协议适配器接口
interface ProtocolAdapter {
  readMeter(meter: SmartMeter): Promise<MeterReadingResult>;
  checkStatus(meter: SmartMeter): Promise<MeterStatusResult>;
}

// 检查是否在Electron环境中
function isElectronEnv(): boolean {
  return typeof window !== 'undefined' &&
         (window as any).electronDB &&
         typeof (window as any).electronDB.meterRead === 'function';
}

// Modbus RTU 适配器（通过TCP连接TAS-LAN-869网关）
class ModbusRTUAdapter implements ProtocolAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();

    try {
      // 检查是否有必要的连接参数
      if (!meter.ipAddress) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '未配置网关IP地址'
        };
      }

      if (!meter.slaveId) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '未配置从站地址'
        };
      }

      // 检查是否在Electron环境中
      if (!isElectronEnv()) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '系统未在Electron环境下运行，无法连接硬件设备'
        };
      }

      const port = meter.port ? parseInt(meter.port) : 8899;
      console.log(`[ModbusRTUAdapter] 读取表具: ${meter.meterNumber}, IP: ${meter.ipAddress}, 端口: ${port}, 从站: ${meter.slaveId}, 协议: ${meter.protocol}`);

      // 调用Electron主进程的TCP/Modbus通信
      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: port,
        slaveId: meter.slaveId,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000,
        funcCode: 0x03,  // 使用功能码0x03（读保持寄存器）
        protocol: meter.protocol  // 传递协议类型，让主进程决定先尝试哪个协议
      });

      console.log('[ModbusRTUAdapter] 读取结果:', result);

      if (result.success) {
        const isElectric = meter.meterType === 'electricity';
        const value = isElectric && result.electricKwh !== undefined 
          ? result.electricKwh 
          : result.waterM3;

        if (value !== undefined) {
          return {
            value: value,
            timestamp,
            success: true,
            waterM3: result.waterM3,
            electricKwh: result.electricKwh,
            rawValue: result.rawValue,
            rawData: result.registerDataHex
          };
        }
      } else if (result.error) {
        // 详细记录错误信息，帮助调试
        console.error('[ModbusRTUAdapter] 读取错误:', result.error);
        return {
          value: 0,
          timestamp,
          success: false,
          error: result.error || result.message || '通讯异常'
        };
      } else {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '响应数据格式异常'
        };
      }
    } catch (error) {
      console.error('[ModbusRTUAdapter] 读取失败:', error);
      return {
        value: 0,
        timestamp,
        success: false,
        error: error instanceof Error ? error.message : '通信异常'
      };
    }
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();

    try {
      if (!meter.ipAddress) {
        return {
          status: 'error',
          timestamp,
          message: '未配置网关IP地址'
        };
      }

      // 检查是否在Electron环境中
      if (!isElectronEnv()) {
        return {
          status: 'error',
          timestamp,
          message: '系统未在Electron环境下运行，无法连接硬件设备'
        };
      }

      console.log(`[ModbusRTUAdapter] 检查连接: ${meter.ipAddress}:${meter.port || 8899}`);

      // 调用Electron主进程检查连接
      const result = await (window as any).electronDB.meterCheckConnection({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 8899,
        timeout: 5000  // 增加超时时间到5秒
      });

      console.log('[ModbusRTUAdapter] 连接检查结果:', result);

      if (result.success && result.connected) {
        return {
          status: 'online',
          timestamp,
          message: '网关连接正常'
        };
      } else {
        return {
          status: 'offline',
          timestamp,
          message: result.error || '网关连接失败'
        };
      }
    } catch (error) {
      console.error('[ModbusRTUAdapter] 连接检测异常:', error);
      return {
        status: 'error',
        timestamp,
        message: error instanceof Error ? error.message : '连接检测异常'
      };
    }
  }
}

// Modbus TCP 适配器（直接TCP连接，不经过网关）
class ModbusTCPAdapter implements ProtocolAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();
    
    try {
      if (!meter.ipAddress) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '未配置IP地址'
        };
      }

      if (!isElectronEnv()) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '系统未在Electron环境下运行，无法连接硬件设备'
        };
      }

      const port = meter.port ? parseInt(meter.port) : 502;
      console.log(`[ModbusTCPAdapter] 连接配置: IP=${meter.ipAddress}, Port=${port}, SlaveId=${meter.slaveId || 1}, 协议: ${meter.protocol}`);

      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: port,
        slaveId: meter.slaveId || 1,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000,
        protocol: meter.protocol
      });

      console.log(`[ModbusTCPAdapter] 读取结果:`, result);
      
      if (result.success) {
        const isElectric = meter.meterType === 'electricity';
        const value = isElectric && result.electricKwh !== undefined 
          ? result.electricKwh 
          : result.waterM3;

        if (value !== undefined) {
          return {
            value: value,
            timestamp,
            success: true,
            waterM3: result.waterM3,
            electricKwh: result.electricKwh,
            rawValue: result.rawValue,
            rawData: result.registerDataHex
          };
        }
      } else if (result.error) {
        console.error(`[ModbusTCPAdapter] 读取错误:`, result.message || result.error);
        return {
          value: 0,
          timestamp,
          success: false,
          error: result.message || result.error
        };
      } else {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '响应数据格式异常'
        };
      }
    } catch (error) {
      return {
        value: 0,
        timestamp,
        success: false,
        error: error instanceof Error ? error.message : '通信异常'
      };
    }
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();

    if (!meter.ipAddress) {
      return { status: 'error', timestamp, message: '未配置IP地址' };
    }

    if (!isElectronEnv()) {
      return {
        status: 'error',
        timestamp,
        message: '系统未在Electron环境下运行，无法连接硬件设备'
      };
    }

    try {
      const result = await (window as any).electronDB.meterCheckConnection({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 502,
        timeout: 3000
      });

      if (result.success && result.connected) {
        return {
          status: 'online',
          timestamp,
          message: '连接正常'
        };
      } else {
        return {
          status: 'offline',
          timestamp,
          message: result.error || '网关连接失败'
        };
      }
    } catch (error) {
      return {
        status: 'error',
        timestamp,
        message: error instanceof Error ? error.message : '连接检测异常'
      };
    }
  }
}

// 德力西电表适配器
class DelixiMeterAdapter implements ProtocolAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();
    
    try {
      if (!meter.ipAddress) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '未配置网关IP地址'
        };
      }

      if (!meter.slaveId) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '未配置从站地址'
        };
      }

      if (!isElectronEnv()) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '系统未在Electron环境下运行，无法连接硬件设备'
        };
      }

      console.log(`[DelixiMeterAdapter] 读取表具: ${meter.meterNumber}, IP: ${meter.ipAddress}, 从站: ${meter.slaveId}, 协议: ${meter.protocol}`);

      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 8899,
        slaveId: meter.slaveId,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000,
        protocol: meter.protocol
      });

      console.log('[DelixiMeterAdapter] 读取结果:', result);

      if (result.success && result.rawValue !== undefined) {
        const rawValue = result.rawValue;
        const electricityKwh = rawValue * 0.01;
        
        return {
          value: electricityKwh,
          timestamp,
          success: true,
          rawValue: rawValue,
          rawData: result.registerDataHex
        };
      } else if (result.error) {
        return {
          value: 0,
          timestamp,
          success: false,
          error: result.message || result.error
        };
      } else {
        return {
          value: 0,
          timestamp,
          success: false,
          error: '响应数据格式异常'
        };
      }
    } catch (error) {
      console.error('[DelixiMeterAdapter] 读取失败:', error);
      return {
        value: 0,
        timestamp,
        success: false,
        error: error instanceof Error ? error.message : '通信异常'
      };
    }
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();
    
    try {
      if (!meter.ipAddress) {
        return {
          status: 'error',
          timestamp,
          message: '未配置网关IP地址'
        };
      }

      if (!isElectronEnv()) {
        return {
          status: 'error',
          timestamp,
          message: '系统未在Electron环境下运行，无法连接硬件设备'
        };
      }

      const result = await (window as any).electronDB.meterCheckConnection({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 8899,
        timeout: 3000
      });

      if (result.success && result.connected) {
        return {
          status: 'online',
          timestamp,
          message: '连接正常'
        };
      } else {
        return {
          status: 'offline',
          timestamp,
          message: result.error || '网关连接失败'
        };
      }
    } catch (error) {
      return {
        status: 'error',
        timestamp,
        message: error instanceof Error ? error.message : '连接检测异常'
      };
    }
  }
}

// 适配器工厂
class AdapterFactory {
  static getAdapter(protocol: string): ProtocolAdapter {
    switch (protocol) {
      case 'modbus-rtu':
        return new ModbusRTUAdapter();
      case 'modbus-tcp':
        return new ModbusTCPAdapter();
      case 'delixi':
        return new DelixiMeterAdapter();
      default:
        return new ModbusRTUAdapter();
    }
  }
}

// 导出适配器工厂
export { AdapterFactory, ProtocolAdapter, MeterReadingResult, MeterStatusResult };
