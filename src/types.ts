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
  landlordId: string; // 房东ID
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
  facilities?: string[]; // 设施设备
  // 账单生成相关字段
  billGenerationDay?: number; // 每月生成账单的日期
  billPaymentDueDay?: number; // 账单支付截止日期
  includedUtilities?: string[]; // 包含在租金中的 utilities
  waterRate?: number; // 水费费率（如果与全局设置不同）
  electricityRate?: number; // 电费费率（如果与全局设置不同）
  internetAmount?: number; // 网络费（如果与全局设置不同）
  sanitationAmount?: number; // 卫生费（如果与全局设置不同）
  propertyFeeAmount?: number; // 物业费（如果与全局设置不同）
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

// 新用户输入类型（不包含自动生成字段）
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
  // 软件激活状态
  isActivated: boolean;
  activate: (registrationCode: string) => Promise<boolean>;
  setIsActivated: (activated: boolean) => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addUser: (user: NewUserInput) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => boolean;
  setUsers: (users: User[]) => void;
  // 权限检查方法
  hasPermission: (permission: string) => boolean;
  getUserPermissions: () => string[];
  isAdmin: () => boolean;
  isManager: () => boolean;
  isStaff: () => boolean;
}

// 智能水电表类型
export interface SmartMeter {
  id: string;
  meterNumber: string; // 表号
  meterType: 'water' | 'electricity'; // 表类型：水表或电表
  propertyId: string; // 绑定的房号
  protocol: 'modbus-rtu' | 'modbus-tcp' | 'dlms' | 'mbus' | 'bacnet' | 'delixi'; // 协议类型
  port?: string; // 端口号（TCP）或串口地址（RTU）
  baudRate?: number; // 波特率
  slaveId?: number; // 从站地址
  ipAddress?: string; // IP地址（用于网络协议）
  deviceAddress?: string; // 设备地址
  status: 'online' | 'offline' | 'error'; // 在线状态
  lastCheckTime?: string; // 最后检测时间
  createdAt: string;
  updatedAt: string;
}

// 抄表规则类型
export interface MeterReadingRule {
  id: string;
  name: string; // 规则名称
  meterId?: string; // 表具ID（可选，与propertyId二选一）
  propertyId?: string; // 房号ID（可选，与meterId二选一）
  meterType: 'water' | 'electricity'; // 表类型
  readingTime: string; // 抄表时间（HH:MM:SS）
  cycle: 'daily' | 'weekly' | 'monthly'; // 抄表周期
  weekDay?: number; // 周几（1-7，用于weekly周期）
  monthDay?: number; // 每月几日（1-31，用于monthly周期）
  useLastDay?: boolean; // 是否使用每月最后一天（用于monthly周期）
  active: boolean; // 是否启用
  createdAt: string;
  updatedAt: string;
}

// 抄表记录类型
export interface MeterReading {
  id: string; // 表具ID
  meterId: string; // 表号
  meterNumber: string; // 表号
  meterType: 'water' | 'electricity'; // 表类型
  propertyId: string; // 绑定的房号
  readingValue: number; // 抄表值
  rawValue?: number; // 原始返回值
  rawData?: string; // 原始通信数据
  readingDate: string; // 抄表日期（精确到秒）
  readingType: 'auto' | 'manual' | 'remote'; // 抄表类型：自动、手动或远程
  ruleId?: string; // 关联的抄表规则ID
  createdAt: string;
  updatedAt: string;
}

// 房东类型
export interface Landlord {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  createdAt: string;
  updatedAt: string;
}



// 合同模板类型
export interface ContractTemplate {
  id: string;
  name: string;
  content: string;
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
  // 检查合同到期并生成草稿
  checkContractExpiration: () => void;
  // 表具状态管理方法
  initializeMeterStatusChecks: () => void;
  updateMeterStatus: (meterId: string) => Promise<any>;
  // 数据清理方法
  cleanupOldMeterReadings: (monthsToKeep?: number) => void;
  // 自动生成账单方法
  generateRentReceipts: () => void;
}
