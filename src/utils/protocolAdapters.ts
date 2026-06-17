// Protocol adapter system
import { SmartMeter } from '../types';

// Meter reading result interface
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

// Meter status interface
interface MeterStatusResult {
  status: 'online' | 'offline' | 'error';
  timestamp: string;
  message?: string;
}

// Protocol adapter interface
interface ProtocolAdapter {
  readMeter(meter: SmartMeter): Promise<MeterReadingResult>;
  checkStatus(meter: SmartMeter): Promise<MeterStatusResult>;
}

// Base adapter with common functionality
abstract class BaseAdapter implements ProtocolAdapter {
  protected createErrorResult(timestamp: string, error: string): MeterReadingResult {
    return {
      value: 0,
      timestamp,
      success: false,
      error
    };
  }

  protected createStatusError(timestamp: string, message: string): MeterStatusResult {
    return {
      status: 'error',
      timestamp,
      message
    };
  }

  abstract readMeter(meter: SmartMeter): Promise<MeterReadingResult>;
  abstract checkStatus(meter: SmartMeter): Promise<MeterStatusResult>;
}

// Modbus RTU adapter (through TCP connection to TAS-LAN-869 gateway)
class ModbusRTUAdapter extends BaseAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();

    return this.createErrorResult(timestamp, 'Hardware communication not available in web mode');
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();

    if (!meter.ipAddress) {
      return {
        status: 'error',
        timestamp,
        message: 'Gateway IP address not configured'
      };
    }

    return {
      status: 'error',
      timestamp,
      message: 'Hardware communication not available in web mode'
    };
  }
}

// Modbus TCP adapter (direct TCP connection)
class ModbusTCPAdapter extends BaseAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();

    return this.createErrorResult(timestamp, 'Hardware communication not available in web mode');
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();

    if (!meter.ipAddress) {
      return this.createStatusError(timestamp, 'IP address not configured');
    }

    return {
      status: 'error',
      timestamp,
      message: 'Hardware communication not available in web mode'
    };
  }
}

// Delixi meter adapter
class DelixiMeterAdapter extends BaseAdapter {
  async readMeter(meter: SmartMeter): Promise<MeterReadingResult> {
    const timestamp = new Date().toISOString();

    return this.createErrorResult(timestamp, 'Hardware communication not available in web mode');
  }

  async checkStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    const timestamp = new Date().toISOString();

    if (!meter.ipAddress) {
      return this.createStatusError(timestamp, 'Gateway IP address not configured');
    }

    return {
      status: 'error',
      timestamp,
      message: 'Hardware communication not available in web mode'
    };
  }
}

// Adapter factory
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

// Export adapter factory
export { AdapterFactory, ProtocolAdapter, MeterReadingResult, MeterStatusResult };
