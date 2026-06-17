// Export all repositories

export { PropertiesRepository, createPropertiesRepository } from './properties';
export { TenantsRepository, createTenantsRepository } from './tenants';
export { ContractsRepository, createContractsRepository } from './contracts';
export { EquipmentRepository, createEquipmentRepository } from './equipment';
export { UsersRepository, createUsersRepository } from './users';
export { RentRecordsRepository, createRentRecordsRepository } from './rentRecords';
export { UtilityBillsRepository, createUtilityBillsRepository } from './utilityBills';
export { RentReceiptsRepository, createRentReceiptsRepository } from './rentReceipts';
export { MaintenanceRecordsRepository, createMaintenanceRecordsRepository } from './maintenanceRecords';
export { SmartMetersRepository, createSmartMetersRepository } from './smartMeters';
export { MeterReadingsRepository, createMeterReadingsRepository } from './meterReadings';
export { MeterReadingRulesRepository, createMeterReadingRulesRepository } from './meterReadingRules';
export { FeeSettingsRepository, createFeeSettingsRepository } from './feeSettings';
export { BillGenerationRulesRepository, createBillGenerationRulesRepository } from './billGenerationRules';

import Database from 'better-sqlite3';
import { PropertiesRepository, createPropertiesRepository } from './properties';
import { TenantsRepository, createTenantsRepository } from './tenants';
import { ContractsRepository, createContractsRepository } from './contracts';
import { EquipmentRepository, createEquipmentRepository } from './equipment';
import { UsersRepository, createUsersRepository } from './users';
import { RentRecordsRepository, createRentRecordsRepository } from './rentRecords';
import { UtilityBillsRepository, createUtilityBillsRepository } from './utilityBills';
import { RentReceiptsRepository, createRentReceiptsRepository } from './rentReceipts';
import { MaintenanceRecordsRepository, createMaintenanceRecordsRepository } from './maintenanceRecords';
import { SmartMetersRepository, createSmartMetersRepository } from './smartMeters';
import { MeterReadingsRepository, createMeterReadingsRepository } from './meterReadings';
import { MeterReadingRulesRepository, createMeterReadingRulesRepository } from './meterReadingRules';
import { FeeSettingsRepository, createFeeSettingsRepository } from './feeSettings';
import { BillGenerationRulesRepository, createBillGenerationRulesRepository } from './billGenerationRules';

export interface Repositories {
  properties: PropertiesRepository;
  tenants: TenantsRepository;
  contracts: ContractsRepository;
  equipment: EquipmentRepository;
  users: UsersRepository;
  rentRecords: RentRecordsRepository;
  utilityBills: UtilityBillsRepository;
  rentReceipts: RentReceiptsRepository;
  maintenanceRecords: MaintenanceRecordsRepository;
  smartMeters: SmartMetersRepository;
  meterReadings: MeterReadingsRepository;
  meterReadingRules: MeterReadingRulesRepository;
  feeSettings: FeeSettingsRepository;
  billGenerationRules: BillGenerationRulesRepository;
}

export function createRepositories(db: Database.Database): Repositories {
  return {
    properties: createPropertiesRepository(db),
    tenants: createTenantsRepository(db),
    contracts: createContractsRepository(db),
    equipment: createEquipmentRepository(db),
    users: createUsersRepository(db),
    rentRecords: createRentRecordsRepository(db),
    utilityBills: createUtilityBillsRepository(db),
    rentReceipts: createRentReceiptsRepository(db),
    maintenanceRecords: createMaintenanceRecordsRepository(db),
    smartMeters: createSmartMetersRepository(db),
    meterReadings: createMeterReadingsRepository(db),
    meterReadingRules: createMeterReadingRulesRepository(db),
    feeSettings: createFeeSettingsRepository(db),
    billGenerationRules: createBillGenerationRulesRepository(db)
  };
}
