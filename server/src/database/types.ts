// Database type definitions - copied from frontend types.ts

// Property type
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

// Tenant type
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

// Equipment type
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

// Rent record type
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

// Maintenance record type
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

// Contract type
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

// Utility bill type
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

// Rent receipt type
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

// User role type
export type UserRole = 'admin' | 'manager' | 'staff';

// User type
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

// Smart meter type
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

// Meter reading rule type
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

// Meter reading type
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

// Landlord type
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

// Contract template type
export interface ContractTemplate {
  id: string;
  name: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// Fee setting type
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

// Bill generation rule type
export interface BillGenerationRule {
  id: string;
  name: string;
  cycle: 'monthly' | 'quarterly' | 'halfYearly' | 'yearly';
  generationDay: number;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}
