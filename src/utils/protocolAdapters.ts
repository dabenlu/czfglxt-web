// 协议适配器系统
import { SmartMeter } from '../types';

// 电表读数接口
interface MeterReadingResult {
  value: number;
  timestamp: string;
  success: boolean;
  error?: string;
  waterM3?: number;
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

      console.log(`[ModbusRTUAdapter] 读取表具: ${meter.meterNumber}, IP: ${meter.ipAddress}, 从站: ${meter.slaveId}`);

      // 调用Electron主进程的TCP/Modbus通信
      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 8899,
        slaveId: meter.slaveId,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000
      });

      console.log('[ModbusRTUAdapter] 读取结果:', result);

      if (result.success && result.waterM3 !== undefined) {
        return {
          value: result.waterM3,
          timestamp,
          success: true,
          waterM3: result.waterM3,
          rawValue: result.rawValue,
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

      // 调用Electron主进程检查连接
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

      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 502,
        slaveId: meter.slaveId || 1,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000
      });

      if (result.success && result.waterM3 !== undefined) {
        return {
          value: result.waterM3,
          timestamp,
          success: true,
          waterM3: result.waterM3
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

      console.log(`[DelixiMeterAdapter] 读取表具: ${meter.meterNumber}, IP: ${meter.ipAddress}, 从站: ${meter.slaveId}`);

      const result = await (window as any).electronDB.meterRead({
        host: meter.ipAddress,
        port: meter.port ? parseInt(meter.port) : 8899,
        slaveId: meter.slaveId,
        startAddr: 0x0000,
        quantity: 2,
        timeout: 5000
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
