// API exports

// Auth API
export { login, logout, getCurrentUser, getToken, setToken, removeToken } from './auth';

// Properties API
export {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyStats,
} from './properties';

// Tenants API
export {
  getTenants,
  getTenant,
  createTenant,
  updateTenant,
  deleteTenant,
} from './tenants';

// Contracts API
export {
  getContracts,
  getContract,
  createContract,
  updateContract,
  deleteContract,
} from './contracts';

// Landlords API
export {
  getLandlords,
  getLandlord,
  createLandlord,
  updateLandlord,
  deleteLandlord,
} from './landlords';

// Contract Templates API
export {
  getContractTemplates,
  getContractTemplate,
  createContractTemplate,
  updateContractTemplate,
  deleteContractTemplate,
} from './contractTemplates';

// Rent Records API
export {
  getRentRecords,
  getRentRecordsByTenant,
  getRentRecordsByProperty,
  getRentRecordsByStatus,
  getRentRecord,
  createRentRecord,
  updateRentRecord,
  deleteRentRecord,
} from './rentRecords';

// Utility Bills API
export {
  getUtilityBills,
  getUtilityBillsByTenant,
  getUtilityBillsByProperty,
  getUtilityBillsByContract,
  getUtilityBill,
  createUtilityBill,
  updateUtilityBill,
  deleteUtilityBill,
} from './utilityBills';

// Rent Receipts API
export {
  getRentReceipts,
  getRentReceiptsByTenant,
  getRentReceiptsByProperty,
  getRentReceiptsByContract,
  getRentReceiptsByStatus,
  getRentReceipt,
  createRentReceipt,
  updateRentReceipt,
  deleteRentReceipt,
} from './rentReceipts';

// Equipment API
export {
  getEquipment,
  getEquipmentByProperty,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from './equipment';

// Maintenance Records API
export {
  getMaintenanceRecords,
  getMaintenanceRecordsByProperty,
  getMaintenanceRecordsByEquipment,
  getMaintenanceRecordsByStatus,
  getMaintenanceRecord,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
} from './maintenanceRecords';

// Smart Meters API
export {
  getSmartMeters,
  getSmartMetersByProperty,
  getSmartMetersByType,
  getSmartMetersByStatus,
  getSmartMeter,
  createSmartMeter,
  updateSmartMeter,
  deleteSmartMeter,
  checkSmartMeterStatus,
} from './smartMeters';

// Meter Readings API
export {
  getMeterReadings,
  getMeterReadingsByMeter,
  getMeterReadingsByProperty,
  getMeterReadingsByType,
  getMeterReadingsByReadingType,
  getMeterReading,
  createMeterReading,
  updateMeterReading,
  deleteMeterReading,
} from './meterReadings';

// Meter Reading Rules API
export {
  getMeterReadingRules,
  getMeterReadingRulesByMeter,
  getMeterReadingRulesByProperty,
  getMeterReadingRulesByType,
  getActiveMeterReadingRules,
  getMeterReadingRule,
  createMeterReadingRule,
  updateMeterReadingRule,
  deleteMeterReadingRule,
} from './meterReadingRules';

// Fee Settings API
export {
  getFeeSettings,
  getFeeSettingsByProperty,
  getFeeSetting,
  createFeeSetting,
  updateFeeSetting,
  deleteFeeSetting,
} from './feeSettings';

// Bill Generation Rules API
export {
  getBillGenerationRules,
  getEnabledBillGenerationRules,
  getBillGenerationRule,
  createBillGenerationRule,
  updateBillGenerationRule,
  deleteBillGenerationRule,
} from './billGenerationRules';

// Users API
export {
  getUsers,
  getUser,
  createUser,
  updateUser,
  updateUserPassword,
  deleteUser,
} from './users';

// System API
export { getDashboard, type DashboardData } from './system';

// Backup API
export { exportAllData, importAllData, type BackupData } from './backup';
