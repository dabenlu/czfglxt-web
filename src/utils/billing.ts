// 费用计算和账单生成工具
import { useAppStore } from '../store/appStore';
import { MeterReading, UtilityBill, RentReceipt } from '../types';

// 费率配置
interface RateConfig {
  electricity: number; // 电费单价
  water: number; // 水费单价
}

// 默认费率
const defaultRates: RateConfig = {
  electricity: 1.0, // 元/度
  water: 5.0 // 元/吨
};

// 费用计算类
class BillingService {
  // 计算指定月份的水电费
  calculateUtilitiesForMonth(propertyId: string, month: string): { electricity: number; water: number } {
    const { meterReadings } = useAppStore.getState();
    
    // 解析月份
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1);
    const endDate = new Date(year, monthNum, 0);
    
    // 获取该房源的所有电表和水表
    const propertyMeterReadings = meterReadings.filter(
      reading => reading.propertyId === propertyId
    );
    
    // 按表号分组
    const meters = new Map<string, MeterReading[]>();
    propertyMeterReadings.forEach(reading => {
      if (!meters.has(reading.meterId)) {
        meters.set(reading.meterId, []);
      }
      meters.get(reading.meterId)?.push(reading);
    });
    
    let totalElectricity = 0;
    let totalWater = 0;
    
    // 计算每个表的用量
    meters.forEach((readings) => {
      // 按日期排序
      const sortedReadings = readings.sort(
        (a, b) => new Date(a.readingDate).getTime() - new Date(b.readingDate).getTime()
      );
      
      // 找到当月的第一次和最后一次抄表
      const monthReadings = sortedReadings.filter(reading => {
        const readingDate = new Date(reading.readingDate);
        return readingDate >= startDate && readingDate <= endDate;
      });
      
      if (monthReadings.length >= 2) {
        const firstReading = monthReadings[0];
        const lastReading = monthReadings[monthReadings.length - 1];
        const usage = lastReading.readingValue - firstReading.readingValue;
        
        if (usage > 0) {
          if (firstReading.meterType === 'electricity') {
            totalElectricity += usage;
          } else if (firstReading.meterType === 'water') {
            totalWater += usage;
          }
        }
      }
    });
    
    return { electricity: totalElectricity, water: totalWater };
  }
  
  // 生成水电费账单
  generateUtilityBill(propertyId: string, tenantId: string, contractId: string, month: string): UtilityBill {
    const { addUtilityBill } = useAppStore.getState();
    
    // 计算用量
    const { electricity, water } = this.calculateUtilitiesForMonth(propertyId, month);
    
    // 解析月份
    const [year, monthNum] = month.split('-').map(Number);
    const startDate = new Date(year, monthNum - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, monthNum, 0).toISOString().split('T')[0];
    
    // 计算费用
    const electricityAmount = electricity * defaultRates.electricity;
    const waterAmount = water * defaultRates.water;
    const totalAmount = electricityAmount + waterAmount;
    
    // 生成账单
    const bill: Omit<UtilityBill, 'id' | 'createdAt' | 'updatedAt'> = {
      propertyId,
      tenantId,
      contractId,
      period: month,
      startDate,
      endDate,
      previousWaterMeter: 0, // 实际应用中应该从数据库获取
      currentWaterMeter: water, // 实际应用中应该从数据库获取
      previousElectricityMeter: 0, // 实际应用中应该从数据库获取
      currentElectricityMeter: electricity, // 实际应用中应该从数据库获取
      electricityUsage: electricity,
      waterUsage: water,
      electricityRate: defaultRates.electricity,
      waterRate: defaultRates.water,
      electricityAmount,
      waterAmount,
      totalAmount,
      status: '未支付',
      dueDate: new Date(year, monthNum, 5).toISOString().split('T')[0], // 当月5日为缴费截止日
      paymentDate: ''
    };
    
    // 添加到状态
    addUtilityBill(bill);
    
    // 构建完整的账单对象
    const newBill: UtilityBill = {
      ...bill,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return newBill;
  }
  
  // 生成房租缴费单
  generateRentReceipt(propertyId: string, tenantId: string, contractId: string, month: string): RentReceipt {
    const { addRentReceipt, properties, contracts } = useAppStore.getState();
    
    // 计算水电费
    const { electricity, water } = this.calculateUtilitiesForMonth(propertyId, month);
    
    // 查找合同信息
    const contract = contracts.find(c => c.id === contractId);
    if (!contract) {
      throw new Error('合同不存在');
    }
    
    // 查找房源信息
    const property = properties.find(p => p.id === propertyId);
    if (!property) {
      throw new Error('房源不存在');
    }
    
    // 计算费用
    const electricityAmount = electricity * defaultRates.electricity;
    const waterAmount = water * defaultRates.water;
    const rentAmount = contract.monthlyRent;
    const totalAmount = rentAmount + electricityAmount + waterAmount;
    
    // 生成缴费单
    const receipt: Omit<RentReceipt, 'id' | 'createdAt' | 'updatedAt'> = {
      propertyId,
      tenantId,
      contractId,
      month,
      periodType: 'monthly',
      period: month,
      propertyNumber: property.name.split(' ')[1] || property.name, // 提取房号
      rentAmount,
      waterUsage: water,
      waterRate: defaultRates.water,
      waterAmount,
      electricityUsage: electricity,
      electricityRate: defaultRates.electricity,
      electricityAmount,
      internetAmount: 0, // 可以根据实际情况调整
      sanitationAmount: 0, // 可以根据实际情况调整
      propertyFeeAmount: 0, // 可以根据实际情况调整
      totalAmount,
      status: '未支付',
      issueDate: new Date().toISOString().split('T')[0],
      paymentDate: ''
    };
    
    // 添加到状态
    addRentReceipt(receipt);
    
    // 构建完整的缴费单对象
    const newReceipt: RentReceipt = {
      ...receipt,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return newReceipt;
  }
  
  // 批量生成指定月份的所有账单
  generateBillsForMonth(month: string): { utilityBills: UtilityBill[]; rentReceipts: RentReceipt[] } {
    const { contracts } = useAppStore.getState();
    
    const utilityBills: UtilityBill[] = [];
    const rentReceipts: RentReceipt[] = [];
    
    // 为每个有效合同生成账单
    contracts.forEach(contract => {
      if (contract.status === '有效') {
        try {
          const utilityBill = this.generateUtilityBill(contract.propertyId, contract.tenantId, contract.id, month);
          const rentReceipt = this.generateRentReceipt(contract.propertyId, contract.tenantId, contract.id, month);
          
          utilityBills.push(utilityBill);
          rentReceipts.push(rentReceipt);
        } catch (error) {
          console.error(`生成账单失败：合同 ${contract.contractNumber} - 错误: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }
    });
    
    return { utilityBills, rentReceipts };
  }
}

// 导出单例实例
export const billingService = new BillingService();
