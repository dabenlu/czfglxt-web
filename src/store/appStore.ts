import { create } from 'zustand';
import { AppState, Property, Tenant, Equipment, RentRecord, MaintenanceRecord, Contract, UtilityBill, RentReceipt, ContractTemplate, SmartMeter, MeterReading, MeterReadingRule } from '../types';
import { persist } from 'zustand/middleware';
import meterStatusManager from '../utils/meterStatusManager';

// 初始模拟数据
const initialProperties: Property[] = [
  {
    id: '1',
    name: '阳光公寓 101',
    address: '北京市朝阳区阳光小区 1 号楼 101',
    type: '公寓',
    area: 80,
    bedrooms: 2,
    bathrooms: 1,
    status: '已出租',
    monthlyRent: 5000,
    deposit: 10000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: '阳光公寓 202',
    address: '北京市朝阳区阳光小区 1 号楼 202',
    type: '公寓',
    area: 100,
    bedrooms: 3,
    bathrooms: 2,
    status: '空闲',
    monthlyRent: 6500,
    deposit: 13000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialTenants: Tenant[] = [
  {
    id: '1',
    name: '张三',
    phone: '13900139001',
    gender: '男',
    idCard: '110101199001011234',
    propertyId: '1',
    leaseStartDate: '2024-01-01',
    leaseEndDate: '2024-12-31',
    status: '活跃',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialContracts: Contract[] = [
  {
    id: '1',
    propertyId: '1',
    tenantId: '1',
    contractNumber: 'HT2024001',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    monthlyRent: 5000,
    deposit: 10000,
    paymentCycle: '月付',
    status: '有效',
    terms: '1. 租金每月1日支付\n2. 不得擅自转租\n3. 保持房屋整洁',
    initialWaterMeter: 0,
    initialElectricityMeter: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialRentRecords: RentRecord[] = [
  {
    id: '1',
    tenantId: '1',
    propertyId: '1',
    amount: 5000,
    dueDate: '2024-01-01',
    paymentDate: '2024-01-01',
    status: '已支付',
    month: '2024-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    tenantId: '1',
    propertyId: '1',
    amount: 5000,
    dueDate: '2024-02-01',
    paymentDate: '',
    status: '未支付',
    month: '2024-02',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialUtilityBills: UtilityBill[] = [
  {
    id: '1',
    propertyId: '1',
    tenantId: '1',
    contractId: '1',
    period: '2024-01',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    previousWaterMeter: 0,
    currentWaterMeter: 20,
    previousElectricityMeter: 0,
    currentElectricityMeter: 100,
    electricityUsage: 100,
    waterUsage: 20,
    electricityRate: 1,
    waterRate: 5,
    electricityAmount: 100,
    waterAmount: 100,
    totalAmount: 200,
    status: '已支付',
    dueDate: '2024-02-01',
    paymentDate: '2024-02-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialRentReceipts: RentReceipt[] = [
  {
    id: '1',
    propertyId: '1',
    tenantId: '1',
    contractId: '1',
    month: '2024-01',
    periodType: 'monthly',
    period: '2024-01',
    propertyNumber: '101',
    rentAmount: 5000,
    waterUsage: 14,
    waterRate: 5,
    waterAmount: 70,
    electricityUsage: 50,
    electricityRate: 1,
    electricityAmount: 50,
    internetAmount: 0,
    sanitationAmount: 0,
    propertyFeeAmount: 0,
    totalAmount: 5120,
    status: '已支付',
    issueDate: '2024-01-01',
    paymentDate: '2024-01-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// 初始合同模板数据
const initialContractTemplates: ContractTemplate[] = [
  {
    id: '1',
    name: '标准房屋租赁合同',
    content: '房屋租赁合同\n\n甲方（出租人）：{landlordName}\n身份证号：{landlordIdCard}\n联系电话：{landlordPhone}\n\n乙方（承租人）：{tenantName}\n身份证号：{tenantIdCard}\n联系电话：{tenantPhone}\n\n根据《中华人民共和国合同法》及相关法律法规的规定，甲乙双方在平等、自愿、公平、诚实信用的基础上，就房屋租赁事宜达成如下协议：\n\n第一条 房屋基本情况\n1. 房屋坐落于：{propertyAddress}\n2. 房屋建筑面积：{propertyArea}平方米\n3. 房屋户型：{propertyType}\n4. 房屋用途：居住\n\n第二条 租赁期限\n1. 租赁期限自{startDate}起至{endDate}止，共计{leaseMonths}个月。\n2. 租赁期满，乙方如需续租，应在租赁期满前30日通知甲方，经甲方同意后，双方重新签订租赁合同。\n\n第三条 租金及支付方式\n1. 房屋月租金为人民币{monthlyRent}元（大写：{monthlyRentText}）。\n2. 租金支付方式：{paymentCycle}。\n3. 乙方应在每个支付周期的前5日内支付当期租金。\n\n第四条 押金\n1. 乙方应向甲方支付押金人民币{deposit}元（大写：{depositText}），作为房屋及设施设备的保证金。\n2. 租赁期满，乙方结清所有费用并完好归还房屋及设施设备后，甲方应在3个工作日内退还押金。\n\n第五条 相关费用\n1. 租赁期间，乙方承担以下费用：水费、电费、燃气费、上网费、卫生费、物业费等。\n2. 乙方应按时缴纳上述费用，逾期未缴造成的后果由乙方承担。\n\n第六条 房屋使用及维护\n1. 乙方应合理使用房屋及设施设备，不得损坏。\n2. 因乙方使用不当造成房屋及设施设备损坏的，乙方应负责修复或赔偿。\n3. 乙方如需对房屋进行装修或改造，应事先征得甲方同意。\n\n第七条 违约责任\n1. 甲方未按约定提供房屋的，应向乙方支付违约金。\n2. 乙方未按约定支付租金的，每逾期一日，应按日租金的5%支付违约金。\n3. 乙方擅自解除合同的，押金不予退还。\n\n第八条 争议解决\n本合同履行过程中如发生争议，双方应协商解决；协商不成的，可向房屋所在地人民法院提起诉讼。\n\n第九条 其他约定\n{otherTerms}\n\n本合同一式两份，甲乙双方各执一份，具有同等法律效力。\n\n甲方（签字）：____________________\n日期：{signDate}\n\n乙方（签字）：____________________\n日期：{signDate}'
  },
  {
    id: '2',
    name: '简易房屋租赁合同',
    content: '房屋租赁合同\n\n出租方（甲方）：{landlordName}\n承租方（乙方）：{tenantName}\n\n一、租赁房屋\n甲方将位于{propertyAddress}的房屋出租给乙方使用。\n\n二、租赁期限\n租赁期限为{leaseMonths}个月，自{startDate}起至{endDate}止。\n\n三、租金及支付方式\n1. 月租金为人民币{monthlyRent}元。\n2. 支付方式：{paymentCycle}。\n\n四、押金\n乙方应向甲方支付押金人民币{deposit}元，租赁期满后如无违约行为，押金无息退还。\n\n五、双方权利义务\n1. 甲方应保证房屋及设施设备完好。\n2. 乙方应按时支付租金，合理使用房屋。\n3. 乙方应承担租赁期间的水电费、物业费等费用。\n\n六、违约责任\n任何一方违反本合同，应承担相应的违约责任。\n\n七、其他\n本合同一式两份，双方各执一份，自签字之日起生效。\n\n甲方签字：____________________\n日期：{signDate}\n\n乙方签字：____________________\n日期：{signDate}'
  },
];

// 初始智能水电表数据
const initialSmartMeters: SmartMeter[] = [
  {
    id: '1',
    meterNumber: 'WATER-001',
    meterType: 'water',
    propertyId: '1',
    protocol: 'modbus-rtu',
    port: '/dev/ttyUSB0',
    baudRate: 9600,
    slaveId: 1,
    status: 'online',
    lastCheckTime: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    meterNumber: 'ELEC-001',
    meterType: 'electricity',
    propertyId: '1',
    protocol: 'modbus-rtu',
    port: '/dev/ttyUSB1',
    slaveId: 1,
    status: 'online',
    lastCheckTime: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// 初始抄表记录数据
const initialMeterReadings: MeterReading[] = [
  {
    id: '1',
    meterId: '1',
    meterNumber: 'WATER-001',
    meterType: 'water',
    propertyId: '1',
    readingValue: 20,
    readingDate: '2024-01-31T12:00:00',
    readingType: 'auto',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    meterId: '2',
    meterNumber: 'ELEC-001',
    meterType: 'electricity',
    propertyId: '1',
    readingValue: 100,
    readingDate: '2024-01-31T12:00:00',
    readingType: 'auto',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// 初始抄表规则数据
const initialMeterReadingRules: MeterReadingRule[] = [];

const initialEquipment: Equipment[] = [
  {
    id: '1',
    name: '空调',
    type: '电器',
    propertyId: '1',
    status: '正常',
    purchaseDate: '2023-01-01',
    warrantyEndDate: '2026-01-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: '冰箱',
    type: '电器',
    propertyId: '1',
    status: '正常',
    purchaseDate: '2023-01-01',
    warrantyEndDate: '2026-01-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const initialMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: '1',
    equipmentId: '1',
    propertyId: '1',
    description: '空调清洗',
    date: '2024-01-15',
    cost: 200,
    status: '已完成',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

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
}>()(
  persist(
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }],
      })),
      updateMaintenanceRecord: (id, record) => set((state) => ({
        maintenanceRecords: state.maintenanceRecords.map((m) =>
          m.id === id ? { ...m, ...record, updatedAt: new Date().toISOString() } : m
        ),
      })),
      deleteMaintenanceRecord: (id) => set((state) => ({
        maintenanceRecords: state.maintenanceRecords.filter((m) => m.id !== id),
      })),
      
      // 合同模板相关方法
      addContractTemplate: (template) => set((state) => ({
        contractTemplates: [...state.contractTemplates, {
          ...template,
          id: Date.now().toString(),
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
          status: 'offline',
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
          id: Date.now().toString(),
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
      
      // 数据设置方法
      setProperties: (properties) => set({ properties }),
      setTenants: (tenants) => set({ tenants }),
      setContracts: (contracts) => set({ contracts }),
      setRentRecords: (records) => set({ rentRecords: records }),
      setEquipment: (equipment) => set({ equipment }),
      setMaintenanceRecords: (records) => set({ maintenanceRecords: records }),
      setUtilityBills: (bills) => set({ utilityBills: bills }),
      setRentReceipts: (receipts) => set({ rentReceipts: receipts }),
      setContractTemplates: (templates) => set({ contractTemplates: templates }),
      setSmartMeters: (meters) => set({ smartMeters: meters }),
      setMeterReadings: (readings) => set({ meterReadings: readings }),
      setMeterReadingRules: (rules) => set({ meterReadingRules: rules }),
      
      // 检查合同到期并生成草稿
      checkContractExpiration: () => {
        const now = new Date();
        const currentContracts = get().contracts;
        const newContracts = [...currentContracts];
        let hasChanges = false;
        
        currentContracts.forEach((contract, index) => {
          // 检查合同是否已过期
          if (contract.status === '有效') {
            const endDate = new Date(contract.endDate);
            const timeDiff = endDate.getTime() - now.getTime();
            const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
            
            // 如果合同已过期，更新状态为已过期
            if (daysDiff < 0) {
              newContracts[index] = {
                ...contract,
                status: '已过期',
                updatedAt: new Date().toISOString(),
              };
              hasChanges = true;
            } else {
              // 检查是否已经为该合同生成了草稿
              const hasDraft = currentContracts.some(c => 
                c.status === '草稿' && 
                c.propertyId === contract.propertyId && 
                c.tenantId === contract.tenantId
              );
              
              // 合同到期前一个月且尚未生成草稿
              if (daysDiff <= 30 && daysDiff > 0 && !hasDraft) {
                // 生成新的合同草稿
                const newDraft: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'> = {
                  propertyId: contract.propertyId,
                  tenantId: contract.tenantId,
                  contractNumber: `HT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(newContracts.length + 1).padStart(2, '0')}`,
                  startDate: endDate.toISOString().split('T')[0],
                  endDate: new Date(endDate.getFullYear() + 1, endDate.getMonth(), endDate.getDate()).toISOString().split('T')[0],
                  monthlyRent: contract.monthlyRent,
                  deposit: contract.deposit,
                  paymentCycle: contract.paymentCycle,
                  status: '草稿',
                  terms: contract.terms,
                  initialWaterMeter: 0,
                  initialElectricityMeter: 0,
                };
                
                newContracts.push({
                  ...newDraft,
                  id: Date.now().toString(),
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
                
                hasChanges = true;
              }
            }
          }
        });
        
        if (hasChanges) {
          set({ contracts: newContracts });
        }
      },
    }),
    {
      name: 'app-storage',
      // 确保不会用初始数据覆盖已有的持久化数据
      merge: (persistedState, currentState) => {
        const merged = {
          ...currentState,
          ...(persistedState as any),
        };
        // 确保每个数组至少有一些数据
        if (!merged.properties || merged.properties.length === 0) {
          merged.properties = initialProperties;
        }
        if (!merged.tenants || merged.tenants.length === 0) {
          merged.tenants = initialTenants;
        }
        if (!merged.contracts || merged.contracts.length === 0) {
          merged.contracts = initialContracts;
        }
        if (!merged.rentRecords || merged.rentRecords.length === 0) {
          merged.rentRecords = initialRentRecords;
        }
        if (!merged.utilityBills || merged.utilityBills.length === 0) {
          merged.utilityBills = initialUtilityBills;
        }
        if (!merged.rentReceipts || merged.rentReceipts.length === 0) {
          merged.rentReceipts = initialRentReceipts;
        }
        if (!merged.equipment || merged.equipment.length === 0) {
          merged.equipment = initialEquipment;
        }
        if (!merged.maintenanceRecords || merged.maintenanceRecords.length === 0) {
          merged.maintenanceRecords = initialMaintenanceRecords;
        }
        if (!merged.contractTemplates || merged.contractTemplates.length === 0) {
          merged.contractTemplates = initialContractTemplates;
        }
        if (!merged.smartMeters || merged.smartMeters.length === 0) {
          merged.smartMeters = initialSmartMeters;
        }
        if (!merged.meterReadings || merged.meterReadings.length === 0) {
          merged.meterReadings = initialMeterReadings;
        }
        if (!merged.meterReadingRules || merged.meterReadingRules.length === 0) {
          merged.meterReadingRules = initialMeterReadingRules;
        }
        return merged;
      },
    }
  )
);
