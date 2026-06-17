// 表具状态管理服务
import { SmartMeter } from '../types';
import { AdapterFactory, MeterStatusResult } from './protocolAdapters';

interface StatusCheckConfig {
  interval: number; // 检测间隔（毫秒）
  timeout: number; // 检测超时时间（毫秒）
}

interface MeterStatusInfo {
  meterId: string;
  status: 'online' | 'offline' | 'error';
  lastChecked: string;
  message?: string;
  protocol: string;
}

class MeterStatusManager {
  private statusChecks: Map<string, ReturnType<typeof setTimeout>> = new Map();
  private statusInfo: Map<string, MeterStatusInfo> = new Map();
  private defaultConfig: StatusCheckConfig = {
    interval: 60000, // 默认1分钟检测一次
    timeout: 5000 // 默认5秒超时
  };

  // 开始检测表具状态（暂时禁用自动检测）
  startStatusCheck(meter: SmartMeter): void {
    // 暂时禁用自动检测，避免性能问题
    console.log(`表具状态检测已禁用: ${meter.meterNumber}`);
  }

  // 停止检测表具状态
  stopStatusCheck(meterId: string): void {
    const interval = this.statusChecks.get(meterId);
    if (interval) {
      clearInterval(interval);
      this.statusChecks.delete(meterId);
    }
  }

  // 检查单个表具状态
  async checkMeterStatus(meter: SmartMeter): Promise<MeterStatusResult> {
    try {
      const adapter = AdapterFactory.getAdapter(meter.protocol);
      const statusResult = await adapter.checkStatus(meter);
      
      // 更新状态信息
      this.statusInfo.set(meter.id, {
        meterId: meter.id,
        status: statusResult.status,
        lastChecked: statusResult.timestamp,
        message: statusResult.message,
        protocol: meter.protocol
      });
      
      return statusResult;
    } catch (error) {
      const errorResult: MeterStatusResult = {
        status: 'error',
        timestamp: new Date().toISOString(),
        message: error instanceof Error ? error.message : '状态检测失败'
      };
      
      // 更新错误状态
      this.statusInfo.set(meter.id, {
        meterId: meter.id,
        status: 'error',
        lastChecked: errorResult.timestamp,
        message: errorResult.message,
        protocol: meter.protocol
      });
      
      return errorResult;
    }
  }

  // 批量检查多个表具状态
  async checkMultipleMetersStatus(meters: SmartMeter[]): Promise<Map<string, MeterStatusResult>> {
    const results = new Map<string, MeterStatusResult>();
    
    await Promise.all(
      meters.map(async (meter) => {
        const result = await this.checkMeterStatus(meter);
        results.set(meter.id, result);
      })
    );
    
    return results;
  }

  // 获取表具状态信息
  getMeterStatusInfo(meterId: string): MeterStatusInfo | undefined {
    return this.statusInfo.get(meterId);
  }

  // 获取所有表具状态信息
  getAllStatusInfo(): MeterStatusInfo[] {
    return Array.from(this.statusInfo.values());
  }

  // 停止所有状态检测
  stopAllStatusChecks(): void {
    this.statusChecks.forEach((interval) => {
      clearInterval(interval);
    });
    this.statusChecks.clear();
    this.statusInfo.clear();
  }

  // 获取活跃的定时器数量
  getActiveCheckCount(): number {
    return this.statusChecks.size;
  }

  // 启动所有表具的状态检测（暂时禁用）
  startAllMetersStatusCheck(meters: SmartMeter[]): void {
    console.log(`批量表具状态检测已禁用，共 ${meters.length} 个表具`);
  }
}

// 导出单例实例
const meterStatusManager = new MeterStatusManager();
export default meterStatusManager;