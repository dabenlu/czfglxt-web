// 后台定时任务系统
import { useAppStore } from '../store/appStore';
import { AdapterFactory } from './protocolAdapters';
import { generateBillsForMonth } from './billing';

// 任务调度器类
class Scheduler {
  private tasks: Map<string, NodeJS.Timeout> = new Map();
  private isRunning: boolean = false;

  // 启动调度器
  start(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('调度器已启动');
    
    // 每60秒检查一次抄表规则
    this.scheduleTask('checkMeterReadingRules', this.checkMeterReadingRules.bind(this), 60000);
    
    // 每天检查一次是否需要生成账单
    this.scheduleTask('checkBillGeneration', this.checkBillGeneration.bind(this), 24 * 60 * 60 * 1000);
    
    // 每小时检查一次合同到期情况
    this.scheduleTask('checkContractExpiration', this.checkContractExpiration.bind(this), 60 * 60 * 1000);
  }

  // 停止调度器
  stop(): void {
    this.tasks.forEach((timeout) => clearTimeout(timeout));
    this.tasks.clear();
    this.isRunning = false;
    console.log('调度器已停止');
  }

  // 调度任务
  private scheduleTask(name: string, callback: () => void, interval: number): void {
    const task = setInterval(callback, interval);
    this.tasks.set(name, task);
  }

  // 检查抄表规则并执行抄表
  private async checkMeterReadingRules(): Promise<void> {
    const { meterReadingRules, smartMeters, addMeterReading } = useAppStore.getState();
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentSecond = now.getSeconds();
    const currentDayOfWeek = now.getDay() || 7; // 转换为1-7，1表示周一
    const currentDayOfMonth = now.getDate();
    
    // 检查每个启用的抄表规则
    for (const rule of meterReadingRules) {
      if (!rule.active) continue;
      
      // 解析抄表时间
      const [hours, minutes, seconds] = rule.readingTime.split(':').map(Number);
      
      // 检查时间是否匹配
      if (hours !== currentHour || minutes !== currentMinute || seconds !== currentSecond) {
        continue;
      }
      
      // 检查周期是否匹配
      let shouldExecute = false;
      
      switch (rule.cycle) {
        case 'daily':
          shouldExecute = true;
          break;
        case 'weekly':
          shouldExecute = rule.weekDay === currentDayOfWeek;
          break;
        case 'monthly':
          if (rule.useLastDay) {
            // 检查是否是当月最后一天
            const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
            shouldExecute = currentDayOfMonth === lastDayOfMonth;
          } else {
            shouldExecute = rule.monthDay === currentDayOfMonth;
          }
          break;
      }
      
      if (shouldExecute) {
        await this.executeMeterReading(rule, addMeterReading, smartMeters);
      }
    }
  }

  // 执行抄表操作
  private async executeMeterReading(rule: any, addMeterReading: any, smartMeters: any[]): Promise<void> {
    // 查找对应的表具
    const meter = smartMeters.find(m => m.id === rule.meterId);
    if (!meter) return;
    
    try {
      // 获取适合的协议适配器
      const adapter = AdapterFactory.getAdapter(meter.protocol);
      
      // 使用适配器读取表具
      const result = await adapter.readMeter(meter);
      
      if (result.success) {
        // 添加抄表记录
        addMeterReading({
          meterId: meter.id,
          meterNumber: meter.meterNumber,
          meterType: meter.meterType,
          propertyId: meter.propertyId,
          readingValue: result.value,
          readingDate: result.timestamp, // 精确到秒
          readingType: 'auto' as 'auto' | 'manual',
          ruleId: rule.id
        });
        
        console.log(`自动抄表完成：${meter.meterNumber} (${meter.meterType === 'water' ? '水表' : '电表'}) - 值: ${result.value}`);
      } else {
        console.error(`抄表失败：${meter.meterNumber} - 错误: ${result.error}`);
      }
    } catch (error) {
      console.error(`抄表过程中出错：${meter.meterNumber} - 错误: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  // 检查是否需要生成账单
  private checkBillGeneration(): void {
    const now = new Date();
    const currentDay = now.getDate();
    
    // 每月1日生成当月账单
    if (currentDay === 1) {
      const currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
      console.log(`开始生成 ${currentMonth} 月份的账单...`);
      
      try {
        const { utilityBills, rentReceipts } = generateBillsForMonth(currentMonth);
        console.log(`账单生成完成：${utilityBills.length} 份水电费账单，${rentReceipts.length} 份房租缴费单`);
      } catch (error) {
        console.error(`生成账单过程中出错：${error instanceof Error ? error.message : '未知错误'}`);
      }
    }
  }
  
  // 检查合同到期情况
  private checkContractExpiration(): void {
    console.log('检查合同到期情况...');
    const { checkContractExpiration } = useAppStore.getState();
    checkContractExpiration();
    console.log('合同到期检查完成');
  }
}

// 导出单例实例
export const scheduler = new Scheduler();
