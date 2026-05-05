import { create } from 'zustand';
import { AppState, Property, Tenant, Equipment, RentRecord, MaintenanceRecord, Contract, UtilityBill, RentReceipt, ContractTemplate, SmartMeter, MeterReading, MeterReadingRule, Landlord, FeeSetting, BillGenerationRule } from '../types';
import meterStatusManager from '../utils/meterStatusManager';

// 生成唯一 ID（时间戳 + 随机数）
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};
import {
  initialProperties,
  initialTenants,
  initialContracts,
  initialRentRecords,
  initialUtilityBills,
  initialRentReceipts,
  initialContractTemplates,
  initialSmartMeters,
  initialMeterReadings,
  initialMeterReadingRules,
  initialEquipment,
  initialMaintenanceRecords,
  initialLandlords,
  initialFeeSettings,
  initialBillGenerationRules
} from './initialData';

// 应用状态管理
export const useAppStore = create<AppState & {
  // 房源相关方法
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProperty: (id: string, property: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  
  // 租户相关方法
  addTenant: (tenant: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTenant: (id: string, tenant: Partial<Tenant>) => void;
  deleteTenant: (id: string) => void;
  
  // 合同相关方法
  addContract: (contract: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContract: (id: string, contract: Partial<Contract>) => void;
  deleteContract: (id: string) => void;
  
  // 租金记录相关方法
  addRentRecord: (record: Omit<RentRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRentRecord: (id: string, record: Partial<RentRecord>) => void;
  deleteRentRecord: (id: string) => void;
  
  // 水电费账单相关方法
  addUtilityBill: (bill: Omit<UtilityBill, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateUtilityBill: (id: string, bill: Partial<UtilityBill>) => void;
  deleteUtilityBill: (id: string) => void;
  
  // 房租缴费单相关方法
  addRentReceipt: (receipt: Omit<RentReceipt, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRentReceipt: (id: string, receipt: Partial<RentReceipt>) => void;
  deleteRentReceipt: (id: string) => void;
  
  // 设备相关方法
  addEquipment: (equipment: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEquipment: (id: string, equipment: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  
  // 维护记录相关方法
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMaintenanceRecord: (id: string, record: Partial<MaintenanceRecord>) => void;
  deleteMaintenanceRecord: (id: string) => void;
  
  // 合同模板相关方法
  addContractTemplate: (template: Omit<ContractTemplate, 'id'>) => void;
  updateContractTemplate: (id: string, template: Partial<ContractTemplate>) => void;
  deleteContractTemplate: (id: string) => void;
  
  // 智能水电表相关方法
  addSmartMeter: (meter: Omit<SmartMeter, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSmartMeter: (id: string, meter: Partial<SmartMeter>) => void;
  deleteSmartMeter: (id: string) => void;
  
  // 抄表记录相关方法
  addMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMeterReading: (id: string, reading: Partial<MeterReading>) => void;
  deleteMeterReading: (id: string) => void;
  
  // 抄表规则相关方法
  addMeterReadingRule: (rule: Omit<MeterReadingRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMeterReadingRule: (id: string, rule: Partial<MeterReadingRule>) => void;
  deleteMeterReadingRule: (id: string) => void;
  
  // 数据设置方法
  setProperties: (properties: Property[]) => void;
  setTenants: (tenants: Tenant[]) => void;
  setContracts: (contracts: Contract[]) => void;
  setRentRecords: (records: RentRecord[]) => void;
  setEquipment: (equipment: Equipment[]) => void;
  setMaintenanceRecords: (records: MaintenanceRecord[]) => void;
  setUtilityBills: (bills: UtilityBill[]) => void;
  setRentReceipts: (receipts: RentReceipt[]) => void;
  setContractTemplates: (templates: ContractTemplate[]) => void;
  setSmartMeters: (meters: SmartMeter[]) => void;
  setMeterReadings: (readings: MeterReading[]) => void;
  setMeterReadingRules: (rules: MeterReadingRule[]) => void;
  
  // 房东相关方法
  addLandlord: (landlord: Omit<Landlord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateLandlord: (id: string, landlord: Partial<Landlord>) => void;
  deleteLandlord: (id: string) => void;
  setLandlords: (landlords: Landlord[]) => void;
  
  // 费用设置相关方法
  addFeeSetting: (setting: Omit<FeeSetting, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFeeSetting: (id: string, setting: Partial<FeeSetting>) => void;
  deleteFeeSetting: (id: string) => void;
  setFeeSettings: (settings: FeeSetting[]) => void;
  
  // 账单生成规则相关方法
  addBillGenerationRule: (rule: Omit<BillGenerationRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBillGenerationRule: (id: string, rule: Partial<BillGenerationRule>) => void;
  deleteBillGenerationRule: (id: string) => void;
  setBillGenerationRules: (rules: BillGenerationRule[]) => void;
  
  // 水电抄表页面 Tab 状态
  activeSmartMeterTab: string;
  setActiveSmartMeterTab: (tab: string) => void;
}>(
  (set, get) => ({
    properties: initialProperties,
    tenants: initialTenants,
    equipment: initialEquipment,
    rentRecords: initialRentRecords,
    maintenanceRecords: initialMaintenanceRecords,
    contracts: initialContracts,
    utilityBills: initialUtilityBills,
    rentReceipts: initialRentReceipts,
    contractTemplates: initialContractTemplates,
    smartMeters: initialSmartMeters,
    meterReadings: initialMeterReadings,
    meterReadingRules: initialMeterReadingRules,
    landlords: initialLandlords,
    feeSettings: initialFeeSettings,
    billGenerationRules: initialBillGenerationRules,
    activeSmartMeterTab: 'manual',
    
    setActiveSmartMeterTab: (tab: string) => set({ activeSmartMeterTab: tab }),
    
    // 初始化表具状态检测
    initializeMeterStatusChecks: () => {
      const smartMeters = get().smartMeters;
      meterStatusManager.startAllMetersStatusCheck(smartMeters);
    },
    
    // 手动更新表具状态
    updateMeterStatus: async (meterId: string) => {
      const smartMeters = get().smartMeters;
      const meter = smartMeters.find(m => m.id === meterId);
      if (meter) {
        const statusResult = await meterStatusManager.checkMeterStatus(meter);
        set((state) => ({
          smartMeters: state.smartMeters.map((m) =>
            m.id === meterId ? { ...m, status: statusResult.status, lastCheckTime: statusResult.timestamp } : m
          ),
        }));
        return statusResult;
      }
      return null;
    },
    
    // 房源相关方法
    addProperty: (property) => set((state) => ({
      properties: [...state.properties, {
        ...property,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateProperty: (id, property) => set((state) => ({
      properties: state.properties.map((p) =>
        p.id === id ? { ...p, ...property, updatedAt: new Date().toISOString() } : p
      ),
    })),
    deleteProperty: (id) => set((state) => ({
      properties: state.properties.filter((p) => p.id !== id),
    })),
    
    // 租户相关方法
    addTenant: (tenant) => set((state) => ({
      tenants: [...state.tenants, {
        ...tenant,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateTenant: (id, tenant) => set((state) => ({
      tenants: state.tenants.map((t) =>
        t.id === id ? { ...t, ...tenant, updatedAt: new Date().toISOString() } : t
      ),
    })),
    deleteTenant: (id) => set((state) => ({
      tenants: state.tenants.filter((t) => t.id !== id),
    })),
    
    // 合同相关方法
    addContract: (contract) => set((state) => ({
      contracts: [...state.contracts, {
        ...contract,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateContract: (id, contract) => set((state) => ({
      contracts: state.contracts.map((c) =>
        c.id === id ? { ...c, ...contract, updatedAt: new Date().toISOString() } : c
      ),
    })),
    deleteContract: (id) => set((state) => ({
      contracts: state.contracts.filter((c) => c.id !== id),
    })),
    
    // 租金记录相关方法
    addRentRecord: (record) => set((state) => ({
      rentRecords: [...state.rentRecords, {
        ...record,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateRentRecord: (id, record) => set((state) => ({
      rentRecords: state.rentRecords.map((r) =>
        r.id === id ? { ...r, ...record, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteRentRecord: (id) => set((state) => ({
      rentRecords: state.rentRecords.filter((r) => r.id !== id),
    })),
    
    // 水电费账单相关方法
    addUtilityBill: (bill) => set((state) => ({
      utilityBills: [...state.utilityBills, {
        ...bill,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateUtilityBill: (id, bill) => set((state) => ({
      utilityBills: state.utilityBills.map((b) =>
        b.id === id ? { ...b, ...bill, updatedAt: new Date().toISOString() } : b
      ),
    })),
    deleteUtilityBill: (id) => set((state) => ({
      utilityBills: state.utilityBills.filter((b) => b.id !== id),
    })),
    
    // 房租缴费单相关方法
    addRentReceipt: (receipt) => set((state) => ({
      rentReceipts: [...state.rentReceipts, {
        ...receipt,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateRentReceipt: (id, receipt) => set((state) => ({
      rentReceipts: state.rentReceipts.map((r) =>
        r.id === id ? { ...r, ...receipt, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteRentReceipt: (id) => set((state) => ({
      rentReceipts: state.rentReceipts.filter((r) => r.id !== id),
    })),
    
    // 设备相关方法
    addEquipment: (equipment) => set((state) => ({
      equipment: [...state.equipment, {
        ...equipment,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateEquipment: (id, equipment) => set((state) => ({
      equipment: state.equipment.map((e) =>
        e.id === id ? { ...e, ...equipment, updatedAt: new Date().toISOString() } : e
      ),
    })),
    deleteEquipment: (id) => set((state) => ({
      equipment: state.equipment.filter((e) => e.id !== id),
    })),
    
    // 维护记录相关方法
    addMaintenanceRecord: (record) => set((state) => ({
      maintenanceRecords: [...state.maintenanceRecords, {
        ...record,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateMaintenanceRecord: (id, record) => set((state) => ({
      maintenanceRecords: state.maintenanceRecords.map((r) =>
        r.id === id ? { ...r, ...record, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteMaintenanceRecord: (id) => set((state) => ({
      maintenanceRecords: state.maintenanceRecords.filter((r) => r.id !== id),
    })),
    
    // 合同模板相关方法
    addContractTemplate: (template) => set((state) => ({
      contractTemplates: [...state.contractTemplates, {
        ...template,
        id: generateId(),
      }],
    })),
    updateContractTemplate: (id, template) => set((state) => ({
      contractTemplates: state.contractTemplates.map((t) =>
        t.id === id ? { ...t, ...template } : t
      ),
    })),
    deleteContractTemplate: (id) => set((state) => ({
      contractTemplates: state.contractTemplates.filter((t) => t.id !== id),
    })),
    
    // 智能水电表相关方法
    addSmartMeter: (meter) => set((state) => ({
      smartMeters: [...state.smartMeters, {
        ...meter,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateSmartMeter: (id, meter) => set((state) => ({
      smartMeters: state.smartMeters.map((m) =>
        m.id === id ? { ...m, ...meter, updatedAt: new Date().toISOString() } : m
      ),
    })),
    deleteSmartMeter: (id) => set((state) => ({
      smartMeters: state.smartMeters.filter((m) => m.id !== id),
    })),
    
    // 抄表记录相关方法
    addMeterReading: (reading) => set((state) => ({
      meterReadings: [...state.meterReadings, {
        ...reading,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateMeterReading: (id, reading) => set((state) => ({
      meterReadings: state.meterReadings.map((r) =>
        r.id === id ? { ...r, ...reading, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteMeterReading: (id) => set((state) => ({
      meterReadings: state.meterReadings.filter((r) => r.id !== id),
    })),
    
    // 抄表规则相关方法
    addMeterReadingRule: (rule) => set((state) => ({
      meterReadingRules: [...state.meterReadingRules, {
        ...rule,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateMeterReadingRule: (id, rule) => set((state) => ({
      meterReadingRules: state.meterReadingRules.map((r) =>
        r.id === id ? { ...r, ...rule, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteMeterReadingRule: (id) => set((state) => ({
      meterReadingRules: state.meterReadingRules.filter((r) => r.id !== id),
    })),
    
    // 房东相关方法
    addLandlord: (landlord) => set((state) => ({
      landlords: [...state.landlords, {
        ...landlord,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateLandlord: (id, landlord) => set((state) => ({
      landlords: state.landlords.map((l) =>
        l.id === id ? { ...l, ...landlord, updatedAt: new Date().toISOString() } : l
      ),
    })),
    deleteLandlord: (id) => set((state) => ({
      landlords: state.landlords.filter((l) => l.id !== id),
    })),
    
    // 数据设置方法
    setProperties: (properties) => set({ properties }),
    setTenants: (tenants) => set({ tenants }),
    setContracts: (contracts) => set({ contracts }),
    setRentRecords: (rentRecords) => set({ rentRecords }),
    setEquipment: (equipment) => set({ equipment }),
    setMaintenanceRecords: (maintenanceRecords) => set({ maintenanceRecords }),
    setUtilityBills: (utilityBills) => set({ utilityBills }),
    setRentReceipts: (rentReceipts) => set({ rentReceipts }),
    setContractTemplates: (contractTemplates) => set({ contractTemplates }),
    setSmartMeters: (smartMeters) => set({ smartMeters }),
    setMeterReadings: (meterReadings) => set({ meterReadings }),
    setMeterReadingRules: (meterReadingRules) => set({ meterReadingRules }),
    setLandlords: (landlords) => set({ landlords }),
    setFeeSettings: (feeSettings) => set({ feeSettings }),
    setBillGenerationRules: (billGenerationRules) => set({ billGenerationRules }),
    
    // 费用设置相关方法
    addFeeSetting: (setting) => set((state) => ({
      feeSettings: [...state.feeSettings, {
        ...setting,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateFeeSetting: (id, setting) => set((state) => ({
      feeSettings: state.feeSettings.map((s) =>
        s.id === id ? { ...s, ...setting, updatedAt: new Date().toISOString() } : s
      ),
    })),
    deleteFeeSetting: (id) => set((state) => ({
      feeSettings: state.feeSettings.filter((s) => s.id !== id),
    })),
    
    // 账单生成规则相关方法
    addBillGenerationRule: (rule) => set((state) => ({
      billGenerationRules: [...state.billGenerationRules, {
        ...rule,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateBillGenerationRule: (id, rule) => set((state) => ({
      billGenerationRules: state.billGenerationRules.map((r) =>
        r.id === id ? { ...r, ...rule, updatedAt: new Date().toISOString() } : r
      ),
    })),
    deleteBillGenerationRule: (id) => set((state) => ({
      billGenerationRules: state.billGenerationRules.filter((r) => r.id !== id),
    })),
    
    // 合同到期检查
    checkContractExpiration: () => {
      const { contracts, updateContract } = get();
      const now = new Date();
      
      contracts.forEach(contract => {
        if (contract.status === '有效') {
          const endDate = new Date(contract.endDate);
          if (endDate < now) {
            updateContract(contract.id, { status: '已过期' });
          }
        }
      });
    },
    
    // 清理旧的抄表记录
    cleanupOldMeterReadings: (monthsToKeep = 12) => {
      const { meterReadings } = get();
      const cutoffDate = new Date();
      cutoffDate.setMonth(cutoffDate.getMonth() - monthsToKeep);
      
      const recentReadings = meterReadings.filter(reading => {
        const readingDate = new Date(reading.readingDate);
        return readingDate >= cutoffDate;
      });
      
      set({ meterReadings: recentReadings });
    },
    
    // 生成租金账单
    generateRentReceipts: () => {
      const { contracts, rentReceipts, addRentReceipt, properties, tenants } = get();
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();
      const receiptMonth = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;

      contracts.forEach(contract => {
        if (contract.status === '有效') {
          // 检查是否已生成当月账单
          const existingReceipt = rentReceipts.find(
            r => r.contractId === contract.id && r.month === receiptMonth
          );
          if (existingReceipt) {
            return; // 已生成，跳过
          }

          const property = properties.find(p => p.id === contract.propertyId);
          const tenant = tenants.find(t => t.id === contract.tenantId);

          // 计算总金额
          const totalAmount = contract.monthlyRent || 0;

          addRentReceipt({
            propertyId: contract.propertyId,
            tenantId: contract.tenantId,
            contractId: contract.id,
            month: receiptMonth,
            periodType: 'monthly',
            period: receiptMonth,
            propertyNumber: property?.name || '',
            rentAmount: contract.monthlyRent || 0,
            waterUsage: 0,
            waterRate: 0,
            waterAmount: 0,
            electricityUsage: 0,
            electricityRate: 0,
            electricityAmount: 0,
            internetAmount: 0,
            sanitationAmount: 0,
            propertyFeeAmount: 0,
            totalAmount: totalAmount,
            status: '未支付',
            issueDate: now.toISOString(),
            paymentDate: '',
          });
        }
      });
    },
  })
);
