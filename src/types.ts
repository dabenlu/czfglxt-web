// 类型定义

// 房源类型
export interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  area: number;
  layout: string;
  status: string;
  facilities: string[];
  createdAt: string;
  updatedAt: string;
}

// 租户类型
export interface Tenant {
  id: string;
  name: string;
  phone: string;
  gender: string;
  idCard: string;
  propertyId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// 设备类型
export interface Equipment {
  id: string;
  name: string;
  type: string;
  propertyId: string;
  status: string;
  purchaseDate: string;
  warrantyEndDate: string;
  createdAt: string;
  updatedAt: string;
}

// 租金记录类型
export interface RentRecord {
  id: string;
  tenantId: string;
  propertyId: string;
  amount: number;
  dueDate: string;
  paymentDate: string;
  status: string;
  month: string;
  createdAt: string;
  updatedAt: string;
}

// 维护记录类型
export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  propertyId: string;
  description: string;
  date: string;
  cost: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// 合同类型
export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  contractNumber: string;
  templateId?: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  paymentCycle: string;
  status: string;
  terms: string;
  initialWaterMeter: number;
  initialElectricityMeter: number;
  facilities?: string[];
  billGenerationDay?: number;
  billPaymentDueDay?: number;
  includedUtilities?: string[];
  waterRate?: number;
  electricityRate?: number;
  internetAmount?: number;
  sanitationAmount?: number;
  propertyFeeAmount?: number;
  createdAt: string;
  updatedAt: string;
}

// 水电费账单类型
export interface UtilityBill {
  id: string;
  propertyId: string;
  tenantId: string;
  contractId: string;
  period: string;
  startDate: string;
  endDate: string;
  previousWaterMeter: number;
  currentWaterMeter: number;
  previousElectricityMeter: number;
  currentElectricityMeter: number;
  electricityUsage: number;
  waterUsage: number;
  electricityRate: number;
  waterRate: number;
  electricityAmount: number;
  waterAmount: number;
  totalAmount: number;
  status: string;
  dueDate: string;
  paymentDate: string;
  createdAt: string;
  updatedAt: string;
}

// 房租缴费单类型
export interface RentReceipt {
  id: string;
  propertyId: string;
  tenantId: string;
  contractId: string;
  month: string;
  periodType: 'monthly' | 'quarterly' | 'halfYearly' | 'yearly';
  period: string;
  propertyNumber: string;
  rentAmount: number;
  waterUsage: number;
  waterRate: number;
  waterAmount: number;
  electricityUsage: number;
  electricityRate: number;
  electricityAmount: number;
  internetAmount: number;
  sanitationAmount: number;
  propertyFeeAmount: number;
  totalAmount: number;
  status: string;
  issueDate: string;
  paymentDate: string;
  createdAt: string;
  updatedAt: string;
}

// 用户角色类型
export type UserRole = 'admin' | 'manager' | 'staff';

// 用户类型
export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

// 新用户输入类型
export interface NewUserInput {
  username: string;
  password: string;
  name: string;
  phone: string;
  email: string;
  role?: UserRole;
}

// 登录状态类型
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  users: User[];
  isActivated: boolean;
  activate: (registrationCode: string) => Promise<boolean>;
  setIsActivated: (activated: boolean) => void;
  initActivatedStatus: () => Promise<void>;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addUser: (user: NewUserInput) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => boolean;
  setUsers: (users: User[]) => void;
  hasPermission: (permission: string) => boolean;
  getUserPermissions: () => string[];
  isAdmin: () => boolean;
  isManager: () => boolean;
  isStaff: () => boolean;
}

// 智能水电表类型
export interface SmartMeter {
  id: string;
  meterNumber: string;
  meterType: 'water' | 'electricity';
  propertyId: string;
  protocol: 'modbus-rtu' | 'modbus-tcp' | 'dlms' | 'mbus' | 'bacnet' | 'delixi';
  port?: string;
  baudRate?: number;
  slaveId?: number;
  ipAddress?: string;
  deviceAddress?: string;
  status: 'online' | 'offline' | 'error';
  lastCheckTime?: string;
  lastReading?: number;
  createdAt: string;
  updatedAt: string;
}

// 抄表规则类型
export interface MeterReadingRule {
  id: string;
  name: string;
  meterId?: string;
  propertyId?: string;
  meterType: 'water' | 'electricity';
  readingTime: string;
  cycle: 'daily' | 'weekly' | 'monthly';
  weekDay?: number;
  monthDay?: number;
  useLastDay?: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// 抄表记录类型
export interface MeterReading {
  id: string;
  meterId: string;
  meterNumber: string;
  meterType: 'water' | 'electricity';
  propertyId: string;
  rawValue: number;
  rawData?: string;
  readingDate: string;
  readingType: 'auto' | 'manual' | 'remote';
  ruleId?: string;
  createdAt: string;
  updatedAt: string;
}

// 房东类型
export interface Landlord {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  bankName?: string;
  bankAccount?: string;
  createdAt: string;
  updatedAt: string;
}

// 合同模板类型 - 新增时间戳字段
export interface ContractTemplate {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// 费用设置类型
export interface FeeSetting {
  id: string;
  propertyId: string;
  waterRate: number;
  electricityRate: number;
  internetAmount: number;
  sanitationAmount: number;
  propertyFeeAmount: number;
  effectiveDate: string;
  createdAt: string;
  updatedAt: string;
}

// 账单生成规则类型
export interface BillGenerationRule {
  id: string;
  name: string;
  cycle: 'monthly' | 'quarterly' | 'halfYearly' | 'yearly';
  generationDay: number;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// 应用状态类型
export interface AppState {
  properties: Property[];
  tenants: Tenant[];
  equipment: Equipment[];
  rentRecords: RentRecord[];
  maintenanceRecords: MaintenanceRecord[];
  contracts: Contract[];
  utilityBills: UtilityBill[];
  rentReceipts: RentReceipt[];
  contractTemplates: ContractTemplate[];
  smartMeters: SmartMeter[];
  meterReadings: MeterReading[];
  meterReadingRules: MeterReadingRule[];
  landlords: Landlord[];
  feeSettings: FeeSetting[];
  billGenerationRules: BillGenerationRule[];
  activeSmartMeterTab: string;
  meterOrder: string[];

  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProperty: (id: string, property: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  setProperties: (properties: Property[]) => void;

  addTenant: (tenant: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTenant: (id: string, tenant: Partial<Tenant>) => void;
  deleteTenant: (id: string) => void;
  setTenants: (tenants: Tenant[]) => void;

  addContract: (contract: Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContract: (id: string, contract: Partial<Contract>) => void;
  deleteContract: (id: string) => void;
  setContracts: (contracts: Contract[]) => void;

  addRentRecord: (record: Omit<RentRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRentRecord: (id: string, record: Partial<RentRecord>) => void;
  deleteRentRecord: (id: string) => void;
  setRentRecords: (records: RentRecord[]) => void;

  addEquipment: (equipment: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEquipment: (id: string, equipment: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  setEquipment: (equipment: Equipment[]) => void;

  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMaintenanceRecord: (id: string, record: Partial<MaintenanceRecord>) => void;
  deleteMaintenanceRecord: (id: string) => void;
  setMaintenanceRecords: (records: MaintenanceRecord[]) => void;

  addUtilityBill: (bill: Omit<UtilityBill, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateUtilityBill: (id: string, bill: Partial<UtilityBill>) => void;
  deleteUtilityBill: (id: string) => void;
  setUtilityBills: (bills: UtilityBill[]) => void;

  addRentReceipt: (receipt: Omit<RentReceipt, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRentReceipt: (id: string, receipt: Partial<RentReceipt>) => void;
  deleteRentReceipt: (id: string) => void;
  setRentReceipts: (receipts: RentReceipt[]) => void;

  addContractTemplate: (template: Omit<ContractTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateContractTemplate: (id: string, template: Partial<ContractTemplate>) => void;
  deleteContractTemplate: (id: string) => void;
  setContractTemplates: (templates: ContractTemplate[]) => void;

  addSmartMeter: (meter: Omit<SmartMeter, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSmartMeter: (id: string, meter: Partial<SmartMeter>) => void;
  deleteSmartMeter: (id: string) => void;
  setSmartMeters: (meters: SmartMeter[]) => void;

  addMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMeterReading: (id: string, reading: Partial<MeterReading>) => void;
  deleteMeterReading: (id: string) => void;
  setMeterReadings: (readings: MeterReading[]) => void;

  addMeterReadingRule: (rule: Omit<MeterReadingRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMeterReadingRule: (id: string, rule: Partial<MeterReadingRule>) => void;
  deleteMeterReadingRule: (id: string) => void;
  setMeterReadingRules: (rules: MeterReadingRule[]) => void;

  addLandlord: (landlord: Omit<Landlord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateLandlord: (id: string, landlord: Partial<Landlord>) => void;
  deleteLandlord: (id: string) => void;
  setLandlords: (landlords: Landlord[]) => void;

  addFeeSetting: (setting: Omit<FeeSetting, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFeeSetting: (id: string, setting: Partial<FeeSetting>) => void;
  deleteFeeSetting: (id: string) => void;
  setFeeSettings: (settings: FeeSetting[]) => void;

  addBillGenerationRule: (rule: Omit<BillGenerationRule, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBillGenerationRule: (id: string, rule: Partial<BillGenerationRule>) => void;
  deleteBillGenerationRule: (id: string) => void;
  setBillGenerationRules: (rules: BillGenerationRule[]) => void;

  setActiveSmartMeterTab: (tab: string) => void;
  setMeterOrder: (order: string[]) => void;

  checkContractExpiration: () => void;
  initializeMeterStatusChecks: () => void;
  updateMeterStatus: (meterId: string) => Promise<any>;
  cleanupOldMeterReadings: (monthsToKeep?: number) => void;
  generateRentReceipts: () => void;
}

// 抄表结果类型
export interface MeterReadingResult {
  value: number;
  timestamp: string;
  success: boolean;
  error?: string;
  rawValue?: number;
  rawData?: string;
  waterM3?: number;
}

// 表具状态检测结果类型
export interface MeterStatusResult {
  status: 'online' | 'offline' | 'error';
  timestamp: string;
  message?: string;
}
