// Database service - API-based implementation
// Replaces Electron IPC and SQLite with API calls

import type { AppState, Property, Tenant, Contract, RentRecord, Equipment, MaintenanceRecord, UtilityBill, RentReceipt, ContractTemplate, SmartMeter, MeterReading, MeterReadingRule, Landlord, FeeSetting, BillGenerationRule, User } from '../types';
import * as api from '../api';

// AppState data type (without store functions)
interface AppStateData {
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
  users?: User[];
  activeSmartMeterTab?: string;
  meterOrder?: string[];
}

export const dbService = {
  // Load all data from server
  async loadAll(): Promise<AppStateData> {
    try {
      const [
        properties,
        tenants,
        contracts,
        landlords,
        equipment,
        maintenanceRecords,
        utilityBills,
        rentReceipts,
        contractTemplates,
        smartMeters,
        meterReadings,
        meterReadingRules,
        feeSettings,
        billGenerationRules,
        users,
      ] = await Promise.all([
        api.getProperties().then(res => res.data.data || []),
        api.getTenants().then(res => res.data.data || []),
        api.getContracts().then(res => res.data.data || []),
        api.getLandlords().then(res => res.data.data || []),
        api.getEquipment().then(res => res.data.data || []),
        api.getMaintenanceRecords().then(res => res.data.data || []),
        api.getUtilityBills().then(res => res.data.data || []),
        api.getRentReceipts().then(res => res.data.data || []),
        api.getContractTemplates().then(res => res.data.data || []),
        api.getSmartMeters().then(res => res.data.data || []),
        api.getMeterReadings().then(res => res.data.data || []),
        api.getMeterReadingRules().then(res => res.data.data || []),
        api.getFeeSettings().then(res => res.data.data || []),
        api.getBillGenerationRules().then(res => res.data.data || []),
        api.getUsers().then(res => res.data.data || []),
      ]);

      // Get rent records (no pagination params, use default)
      const rentRecordsData = await api.getRentRecords();
      const rentRecords = rentRecordsData.data?.data || [];

      return {
        properties,
        tenants,
        contracts,
        landlords,
        equipment,
        maintenanceRecords,
        rentRecords,
        utilityBills,
        rentReceipts,
        contractTemplates,
        smartMeters,
        meterReadings,
        meterReadingRules,
        feeSettings,
        billGenerationRules,
        users,
      };
    } catch (error) {
      console.error('[dbService] loadAll failed:', error);
      throw error;
    }
  },

  // Import all data to server
  async importAll(data: AppStateData): Promise<void> {
    try {
      // Import data in parallel by category
      const promises: Promise<void>[] = [];

      // Import properties
      if (data.properties?.length) {
        promises.push(
          Promise.all(data.properties.map(p => api.createProperty(p as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some properties failed to import:', errors);
            })
        );
      }

      // Import tenants
      if (data.tenants?.length) {
        promises.push(
          Promise.all(data.tenants.map(t => api.createTenant(t as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some tenants failed to import:', errors);
            })
        );
      }

      // Import landlords
      if (data.landlords?.length) {
        promises.push(
          Promise.all(data.landlords.map(l => api.createLandlord(l as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some landlords failed to import:', errors);
            })
        );
      }

      // Import contracts
      if (data.contracts?.length) {
        promises.push(
          Promise.all(data.contracts.map(c => api.createContract(c as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some contracts failed to import:', errors);
            })
        );
      }

      // Import equipment
      if (data.equipment?.length) {
        promises.push(
          Promise.all(data.equipment.map(e => api.createEquipment(e as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some equipment failed to import:', errors);
            })
        );
      }

      // Import maintenance records
      if (data.maintenanceRecords?.length) {
        promises.push(
          Promise.all(data.maintenanceRecords.map(m => api.createMaintenanceRecord(m as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some maintenance records failed to import:', errors);
            })
        );
      }

      // Import utility bills
      if (data.utilityBills?.length) {
        promises.push(
          Promise.all(data.utilityBills.map(b => api.createUtilityBill(b as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some utility bills failed to import:', errors);
            })
        );
      }

      // Import rent receipts
      if (data.rentReceipts?.length) {
        promises.push(
          Promise.all(data.rentReceipts.map(r => api.createRentReceipt(r as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some rent receipts failed to import:', errors);
            })
        );
      }

      // Import contract templates
      if (data.contractTemplates?.length) {
        promises.push(
          Promise.all(data.contractTemplates.map(t => api.createContractTemplate(t as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some contract templates failed to import:', errors);
            })
        );
      }

      // Import smart meters
      if (data.smartMeters?.length) {
        promises.push(
          Promise.all(data.smartMeters.map(m => api.createSmartMeter(m as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some smart meters failed to import:', errors);
            })
        );
      }

      // Import meter readings
      if (data.meterReadings?.length) {
        promises.push(
          Promise.all(data.meterReadings.map(m => api.createMeterReading(m as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some meter readings failed to import:', errors);
            })
        );
      }

      // Import meter reading rules
      if (data.meterReadingRules?.length) {
        promises.push(
          Promise.all(data.meterReadingRules.map(r => api.createMeterReadingRule(r as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some meter reading rules failed to import:', errors);
            })
        );
      }

      // Import fee settings
      if (data.feeSettings?.length) {
        promises.push(
          Promise.all(data.feeSettings.map(f => api.createFeeSetting(f as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some fee settings failed to import:', errors);
            })
        );
      }

      // Import bill generation rules
      if (data.billGenerationRules?.length) {
        promises.push(
          Promise.all(data.billGenerationRules.map(b => api.createBillGenerationRule(b as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some bill generation rules failed to import:', errors);
            })
        );
      }

      // Import users
      if (data.users?.length) {
        promises.push(
          Promise.all(data.users.map(u => api.createUser(u as any).catch(e => ({ error: e }))))
            .then(results => {
              const errors = results.filter(r => r.error);
              if (errors.length) console.error('[dbService] Some users failed to import:', errors);
            })
        );
      }

      await Promise.all(promises);
    } catch (error) {
      console.error('[dbService] importAll failed:', error);
      throw error;
    }
  },

  // Save property (create or update)
  async saveProperty(property: Partial<Property> & { id?: string }): Promise<void> {
    try {
      if (property.id) {
        await api.updateProperty(property.id, property);
      } else {
        await api.createProperty(property as any);
      }
    } catch (error) {
      console.error('[dbService] saveProperty failed:', error);
      throw error;
    }
  },

  // Save tenant (create or update)
  async saveTenant(tenant: Partial<Tenant> & { id?: string }): Promise<void> {
    try {
      if (tenant.id) {
        await api.updateTenant(tenant.id, tenant);
      } else {
        await api.createTenant(tenant as any);
      }
    } catch (error) {
      console.error('[dbService] saveTenant failed:', error);
      throw error;
    }
  },

  // Save contract (create or update)
  async saveContract(contract: Contract): Promise<void> {
    try {
      if (contract.id) {
        await api.updateContract(contract.id, contract);
      } else {
        await api.createContract(contract as any);
      }
    } catch (error) {
      console.error('[dbService] saveContract failed:', error);
      throw error;
    }
  },

  // Save rent record (create or update)
  async saveRentRecord(record: Partial<RentRecord> & { id?: string }): Promise<void> {
    try {
      if (record.id) {
        await api.updateRentRecord(record.id, record);
      } else {
        await api.createRentRecord(record as any);
      }
    } catch (error) {
      console.error('[dbService] saveRentRecord failed:', error);
      throw error;
    }
  },

  // Save equipment (create or update)
  async saveEquipment(equipment: Equipment): Promise<void> {
    try {
      if (equipment.id) {
        await api.updateEquipment(equipment.id, equipment);
      } else {
        await api.createEquipment(equipment as any);
      }
    } catch (error) {
      console.error('[dbService] saveEquipment failed:', error);
      throw error;
    }
  },

  // Save maintenance record (create or update)
  async saveMaintenanceRecord(record: MaintenanceRecord): Promise<void> {
    try {
      if (record.id) {
        await api.updateMaintenanceRecord(record.id, record);
      } else {
        await api.createMaintenanceRecord(record as any);
      }
    } catch (error) {
      console.error('[dbService] saveMaintenanceRecord failed:', error);
      throw error;
    }
  },

  // Save utility bill (create or update)
  async saveUtilityBill(bill: Partial<UtilityBill> & { id?: string }): Promise<void> {
    try {
      if (bill.id) {
        await api.updateUtilityBill(bill.id, bill);
      } else {
        await api.createUtilityBill(bill as any);
      }
    } catch (error) {
      console.error('[dbService] saveUtilityBill failed:', error);
      throw error;
    }
  },

  // Save rent receipt (create or update)
  async saveRentReceipt(receipt: Partial<RentReceipt> & { id?: string }): Promise<void> {
    try {
      if (receipt.id) {
        await api.updateRentReceipt(receipt.id, receipt);
      } else {
        await api.createRentReceipt(receipt as any);
      }
    } catch (error) {
      console.error('[dbService] saveRentReceipt failed:', error);
      throw error;
    }
  },

  // Save contract template (create or update)
  async saveContractTemplate(template: Partial<ContractTemplate> & { id?: string }): Promise<void> {
    try {
      if (template.id) {
        await api.updateContractTemplate(template.id, template);
      } else {
        await api.createContractTemplate(template as any);
      }
    } catch (error) {
      console.error('[dbService] saveContractTemplate failed:', error);
      throw error;
    }
  },

  // Save smart meter (create or update)
  async saveSmartMeter(meter: Partial<SmartMeter> & { id?: string }): Promise<void> {
    try {
      if (meter.id) {
        await api.updateSmartMeter(meter.id, meter);
      } else {
        await api.createSmartMeter(meter as any);
      }
    } catch (error) {
      console.error('[dbService] saveSmartMeter failed:', error);
      throw error;
    }
  },

  // Save meter reading (create or update)
  async saveMeterReading(reading: Partial<MeterReading> & { id?: string }): Promise<void> {
    try {
      if (reading.id) {
        await api.updateMeterReading(reading.id, reading);
      } else {
        await api.createMeterReading(reading as any);
      }
    } catch (error) {
      console.error('[dbService] saveMeterReading failed:', error);
      throw error;
    }
  },

  // Save meter reading rule (create or update)
  async saveMeterReadingRule(rule: Partial<MeterReadingRule> & { id?: string }): Promise<void> {
    try {
      if (rule.id) {
        await api.updateMeterReadingRule(rule.id, rule);
      } else {
        await api.createMeterReadingRule(rule as any);
      }
    } catch (error) {
      console.error('[dbService] saveMeterReadingRule failed:', error);
      throw error;
    }
  },

  // Save landlord (create or update)
  async saveLandlord(landlord: Partial<Landlord> & { id?: string }): Promise<void> {
    try {
      if (landlord.id) {
        await api.updateLandlord(landlord.id, landlord);
      } else {
        await api.createLandlord(landlord as any);
      }
    } catch (error) {
      console.error('[dbService] saveLandlord failed:', error);
      throw error;
    }
  },

  // Save fee setting (create or update)
  async saveFeeSetting(setting: Partial<FeeSetting> & { id?: string }): Promise<void> {
    try {
      if (setting.id) {
        await api.updateFeeSetting(setting.id, setting);
      } else {
        await api.createFeeSetting(setting as any);
      }
    } catch (error) {
      console.error('[dbService] saveFeeSetting failed:', error);
      throw error;
    }
  },

  // Save bill generation rule (create or update)
  async saveBillGenerationRule(rule: Partial<BillGenerationRule> & { id?: string }): Promise<void> {
    try {
      if (rule.id) {
        await api.updateBillGenerationRule(rule.id, rule);
      } else {
        await api.createBillGenerationRule(rule as any);
      }
    } catch (error) {
      console.error('[dbService] saveBillGenerationRule failed:', error);
      throw error;
    }
  },

  // Save user (create or update)
  async saveUser(user: Partial<User> & { id?: string }): Promise<void> {
    try {
      if (user.id) {
        await api.updateUser(user.id, user);
      } else {
        await api.createUser(user as any);
      }
    } catch (error) {
      console.error('[dbService] saveUser failed:', error);
      throw error;
    }
  },

  // Delete property
  async deleteProperty(id: string): Promise<void> {
    try {
      await api.deleteProperty(id);
    } catch (error) {
      console.error('[dbService] deleteProperty failed:', error);
      throw error;
    }
  },

  // Delete tenant
  async deleteTenant(id: string): Promise<void> {
    try {
      await api.deleteTenant(id);
    } catch (error) {
      console.error('[dbService] deleteTenant failed:', error);
      throw error;
    }
  },

  // Delete contract
  async deleteContract(id: string): Promise<void> {
    try {
      await api.deleteContract(id);
    } catch (error) {
      console.error('[dbService] deleteContract failed:', error);
      throw error;
    }
  },

  // Delete rent record
  async deleteRentRecord(id: string): Promise<void> {
    try {
      await api.deleteRentRecord(id);
    } catch (error) {
      console.error('[dbService] deleteRentRecord failed:', error);
      throw error;
    }
  },

  // Delete equipment
  async deleteEquipment(id: string): Promise<void> {
    try {
      await api.deleteEquipment(id);
    } catch (error) {
      console.error('[dbService] deleteEquipment failed:', error);
      throw error;
    }
  },

  // Delete maintenance record
  async deleteMaintenanceRecord(id: string): Promise<void> {
    try {
      await api.deleteMaintenanceRecord(id);
    } catch (error) {
      console.error('[dbService] deleteMaintenanceRecord failed:', error);
      throw error;
    }
  },

  // Delete utility bill
  async deleteUtilityBill(id: string): Promise<void> {
    try {
      await api.deleteUtilityBill(id);
    } catch (error) {
      console.error('[dbService] deleteUtilityBill failed:', error);
      throw error;
    }
  },

  // Delete rent receipt
  async deleteRentReceipt(id: string): Promise<void> {
    try {
      await api.deleteRentReceipt(id);
    } catch (error) {
      console.error('[dbService] deleteRentReceipt failed:', error);
      throw error;
    }
  },

  // Delete contract template
  async deleteContractTemplate(id: string): Promise<void> {
    try {
      await api.deleteContractTemplate(id);
    } catch (error) {
      console.error('[dbService] deleteContractTemplate failed:', error);
      throw error;
    }
  },

  // Delete smart meter
  async deleteSmartMeter(id: string): Promise<void> {
    try {
      await api.deleteSmartMeter(id);
    } catch (error) {
      console.error('[dbService] deleteSmartMeter failed:', error);
      throw error;
    }
  },

  // Delete meter reading
  async deleteMeterReading(id: string): Promise<void> {
    try {
      await api.deleteMeterReading(id);
    } catch (error) {
      console.error('[dbService] deleteMeterReading failed:', error);
      throw error;
    }
  },

  // Delete meter reading rule
  async deleteMeterReadingRule(id: string): Promise<void> {
    try {
      await api.deleteMeterReadingRule(id);
    } catch (error) {
      console.error('[dbService] deleteMeterReadingRule failed:', error);
      throw error;
    }
  },

  // Delete landlord
  async deleteLandlord(id: string): Promise<void> {
    try {
      await api.deleteLandlord(id);
    } catch (error) {
      console.error('[dbService] deleteLandlord failed:', error);
      throw error;
    }
  },

  // Delete fee setting
  async deleteFeeSetting(id: string): Promise<void> {
    try {
      await api.deleteFeeSetting(id);
    } catch (error) {
      console.error('[dbService] deleteFeeSetting failed:', error);
      throw error;
    }
  },

  // Delete bill generation rule
  async deleteBillGenerationRule(id: string): Promise<void> {
    try {
      await api.deleteBillGenerationRule(id);
    } catch (error) {
      console.error('[dbService] deleteBillGenerationRule failed:', error);
      throw error;
    }
  },

  // Delete user
  async deleteUser(id: string): Promise<void> {
    try {
      await api.deleteUser(id);
    } catch (error) {
      console.error('[dbService] deleteUser failed:', error);
      throw error;
    }
  },
};
