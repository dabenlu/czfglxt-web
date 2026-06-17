import { create } from 'zustand';
import { AppState } from '../types';
import meterStatusManager from '../utils/meterStatusManager';
import { dbService } from '../services/dbService';

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const useAppStore = create<AppState & { loading: boolean; error: string | null; loadAll: () => Promise<void>; clearError: () => void }>()(
  (set, get) => ({
    // Initial data
    properties: [],
    tenants: [],
    equipment: [],
    rentRecords: [],
    maintenanceRecords: [],
    contracts: [],
    utilityBills: [],
    rentReceipts: [],
    contractTemplates: [],
    smartMeters: [],
    meterReadings: [],
    meterReadingRules: [],
    landlords: [],
    feeSettings: [],
    billGenerationRules: [],
    activeSmartMeterTab: 'reading',
    meterOrder: [],

    // Loading and error states
    loading: false,
    error: null,
    clearError: () => set({ error: null }),

    // Load all data from API on app initialization
    loadAll: async () => {
      set({ loading: true, error: null });
      try {
        const data = await dbService.loadAll();
        set({
          properties: data.properties || [],
          tenants: data.tenants || [],
          equipment: data.equipment || [],
          rentRecords: data.rentRecords || [],
          maintenanceRecords: data.maintenanceRecords || [],
          contracts: data.contracts || [],
          utilityBills: data.utilityBills || [],
          rentReceipts: data.rentReceipts || [],
          contractTemplates: data.contractTemplates || [],
          smartMeters: data.smartMeters || [],
          meterReadings: data.meterReadings || [],
          meterReadingRules: data.meterReadingRules || [],
          landlords: data.landlords || [],
          feeSettings: data.feeSettings || [],
          billGenerationRules: data.billGenerationRules || [],
          loading: false,
        });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to load data', loading: false });
      }
    },

    setActiveSmartMeterTab: (tab: string) => set({ activeSmartMeterTab: tab }),
    setMeterOrder: (order: string[]) => set({ meterOrder: order }),

    initializeMeterStatusChecks: () => {
      const smartMeters = get().smartMeters;
      meterStatusManager.startAllMetersStatusCheck(smartMeters);
    },

    updateMeterStatus: async (meterId: string) => {
      const smartMeters = get().smartMeters;
      const meter = smartMeters.find(m => m.id === meterId);
      if (meter) {
        const statusResult = await meterStatusManager.checkMeterStatus(meter);
        set((state) => ({
          smartMeters: state.smartMeters.map((m) =>
            m.id === meterId ? {
              ...m,
              status: statusResult.status,
              lastCheckTime: new Date().toISOString()
            } : m
          ),
        }));
        return statusResult;
      }
      return null;
    },

    addProperty: async (property) => {
      const newProperty = {
        ...property,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      // Optimistic update
      set((state) => ({
        properties: [...state.properties, newProperty],
      }));
      // Call API
      try {
        await dbService.saveProperty(newProperty);
      } catch (error) {
        // Rollback on failure
        set((state) => ({
          properties: state.properties.filter((p) => p.id !== newProperty.id),
          error: 'Failed to add property',
        }));
      }
    },
    updateProperty: async (id, property) => {
      const updatedData = { ...property, updatedAt: new Date().toISOString() };
      const previousState = get().properties;
      // Optimistic update
      set((state) => ({
        properties: state.properties.map((p) =>
          p.id === id ? { ...p, ...updatedData } : p
        ),
      }));
      // Call API
      try {
        await dbService.saveProperty({ ...updatedData, id });
      } catch (error) {
        // Rollback on failure
        set({ properties: previousState, error: 'Failed to update property' });
      }
    },
    deleteProperty: async (id) => {
      const previousState = get().properties;
      // Optimistic update
      set((state) => ({
        properties: state.properties.filter((p) => p.id !== id),
      }));
      // Call API
      try {
        await dbService.deleteProperty(id);
      } catch (error) {
        // Rollback on failure
        set({ properties: previousState, error: 'Failed to delete property' });
      }
    },

    addTenant: async (tenant) => {
      const newTenant = {
        ...tenant,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        tenants: [...state.tenants, newTenant],
      }));
      try {
        await dbService.saveTenant(newTenant);
      } catch (error) {
        set((state) => ({
          tenants: state.tenants.filter((t) => t.id !== newTenant.id),
          error: 'Failed to add tenant',
        }));
      }
    },
    updateTenant: async (id, tenant) => {
      const updatedData = { ...tenant, updatedAt: new Date().toISOString() };
      const previousState = get().tenants;
      set((state) => ({
        tenants: state.tenants.map((t) =>
          t.id === id ? { ...t, ...updatedData } : t
        ),
      }));
      try {
        await dbService.saveTenant({ ...updatedData, id });
      } catch (error) {
        set({ tenants: previousState, error: 'Failed to update tenant' });
      }
    },
    deleteTenant: async (id) => {
      const previousState = get().tenants;
      set((state) => ({
        tenants: state.tenants.filter((t) => t.id !== id),
      }));
      try {
        await dbService.deleteTenant(id);
      } catch (error) {
        set({ tenants: previousState, error: 'Failed to delete tenant' });
      }
    },

    addContract: async (contract) => {
      const newContract = {
        ...contract,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        contracts: [...state.contracts, newContract],
      }));
      try {
        await dbService.saveContract(newContract);
      } catch (error) {
        set((state) => ({
          contracts: state.contracts.filter((c) => c.id !== newContract.id),
          error: 'Failed to add contract',
        }));
      }
    },
    updateContract: async (id, contract) => {
      const updatedData = { ...contract, updatedAt: new Date().toISOString() };
      const previousState = get().contracts;
      set((state) => ({
        contracts: state.contracts.map((c) =>
          c.id === id ? { ...c, ...updatedData } : c
        ),
      }));
      try {
        await dbService.saveContract({ ...updatedData, id } as any);
      } catch (error) {
        set({ contracts: previousState, error: 'Failed to update contract' });
      }
    },
    deleteContract: async (id) => {
      const previousState = get().contracts;
      set((state) => ({
        contracts: state.contracts.filter((c) => c.id !== id),
      }));
      try {
        await dbService.deleteContract(id);
      } catch (error) {
        set({ contracts: previousState, error: 'Failed to delete contract' });
      }
    },

    addRentRecord: async (record) => {
      const newRecord = {
        ...record,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        rentRecords: [...state.rentRecords, newRecord],
      }));
      try {
        await dbService.saveRentRecord(newRecord);
      } catch (error) {
        set((state) => ({
          rentRecords: state.rentRecords.filter((r) => r.id !== newRecord.id),
          error: 'Failed to add rent record',
        }));
      }
    },
    updateRentRecord: async (id, record) => {
      const updatedData = { ...record, updatedAt: new Date().toISOString() };
      const previousState = get().rentRecords;
      set((state) => ({
        rentRecords: state.rentRecords.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveRentRecord({ ...updatedData, id });
      } catch (error) {
        set({ rentRecords: previousState, error: 'Failed to update rent record' });
      }
    },
    deleteRentRecord: async (id) => {
      const previousState = get().rentRecords;
      set((state) => ({
        rentRecords: state.rentRecords.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteRentRecord(id);
      } catch (error) {
        set({ rentRecords: previousState, error: 'Failed to delete rent record' });
      }
    },

    addUtilityBill: async (bill) => {
      const newBill = {
        ...bill,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        utilityBills: [...state.utilityBills, newBill],
      }));
      try {
        await dbService.saveUtilityBill(newBill);
      } catch (error) {
        set((state) => ({
          utilityBills: state.utilityBills.filter((b) => b.id !== newBill.id),
          error: 'Failed to add utility bill',
        }));
      }
    },
    updateUtilityBill: async (id, bill) => {
      const updatedData = { ...bill, updatedAt: new Date().toISOString() };
      const previousState = get().utilityBills;
      set((state) => ({
        utilityBills: state.utilityBills.map((b) =>
          b.id === id ? { ...b, ...updatedData } : b
        ),
      }));
      try {
        await dbService.saveUtilityBill({ ...updatedData, id });
      } catch (error) {
        set({ utilityBills: previousState, error: 'Failed to update utility bill' });
      }
    },
    deleteUtilityBill: async (id) => {
      const previousState = get().utilityBills;
      set((state) => ({
        utilityBills: state.utilityBills.filter((b) => b.id !== id),
      }));
      try {
        await dbService.deleteUtilityBill(id);
      } catch (error) {
        set({ utilityBills: previousState, error: 'Failed to delete utility bill' });
      }
    },

    addRentReceipt: async (receipt) => {
      const newReceipt = {
        ...receipt,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        rentReceipts: [...state.rentReceipts, newReceipt],
      }));
      try {
        await dbService.saveRentReceipt(newReceipt);
      } catch (error) {
        set((state) => ({
          rentReceipts: state.rentReceipts.filter((r) => r.id !== newReceipt.id),
          error: 'Failed to add rent receipt',
        }));
      }
    },
    updateRentReceipt: async (id, receipt) => {
      const updatedData = { ...receipt, updatedAt: new Date().toISOString() };
      const previousState = get().rentReceipts;
      set((state) => ({
        rentReceipts: state.rentReceipts.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveRentReceipt({ ...updatedData, id });
      } catch (error) {
        set({ rentReceipts: previousState, error: 'Failed to update rent receipt' });
      }
    },
    deleteRentReceipt: async (id) => {
      const previousState = get().rentReceipts;
      set((state) => ({
        rentReceipts: state.rentReceipts.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteRentReceipt(id);
      } catch (error) {
        set({ rentReceipts: previousState, error: 'Failed to delete rent receipt' });
      }
    },

    addEquipment: async (equipment) => {
      const newEquipment = {
        ...equipment,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        equipment: [...state.equipment, newEquipment],
      }));
      try {
        await dbService.saveEquipment(newEquipment);
      } catch (error) {
        set((state) => ({
          equipment: state.equipment.filter((e) => e.id !== newEquipment.id),
          error: 'Failed to add equipment',
        }));
      }
    },
    updateEquipment: async (id, equipment) => {
      const updatedData = { ...equipment, updatedAt: new Date().toISOString() };
      const previousState = get().equipment;
      set((state) => ({
        equipment: state.equipment.map((e) =>
          e.id === id ? { ...e, ...updatedData } : e
        ),
      }));
      try {
        await dbService.saveEquipment({ ...updatedData, id } as any);
      } catch (error) {
        set({ equipment: previousState, error: 'Failed to update equipment' });
      }
    },
    deleteEquipment: async (id) => {
      const previousState = get().equipment;
      set((state) => ({
        equipment: state.equipment.filter((e) => e.id !== id),
      }));
      try {
        await dbService.deleteEquipment(id);
      } catch (error) {
        set({ equipment: previousState, error: 'Failed to delete equipment' });
      }
    },

    addMaintenanceRecord: async (record) => {
      const newRecord = {
        ...record,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        maintenanceRecords: [...state.maintenanceRecords, newRecord],
      }));
      try {
        await dbService.saveMaintenanceRecord(newRecord);
      } catch (error) {
        set((state) => ({
          maintenanceRecords: state.maintenanceRecords.filter((r) => r.id !== newRecord.id),
          error: 'Failed to add maintenance record',
        }));
      }
    },
    updateMaintenanceRecord: async (id, record) => {
      const updatedData = { ...record, updatedAt: new Date().toISOString() };
      const previousState = get().maintenanceRecords;
      set((state) => ({
        maintenanceRecords: state.maintenanceRecords.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveMaintenanceRecord({ ...updatedData, id } as any);
      } catch (error) {
        set({ maintenanceRecords: previousState, error: 'Failed to update maintenance record' });
      }
    },
    deleteMaintenanceRecord: async (id) => {
      const previousState = get().maintenanceRecords;
      set((state) => ({
        maintenanceRecords: state.maintenanceRecords.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteMaintenanceRecord(id);
      } catch (error) {
        set({ maintenanceRecords: previousState, error: 'Failed to delete maintenance record' });
      }
    },

    addContractTemplate: async (template) => {
      const newTemplate = {
        ...template,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        contractTemplates: [...state.contractTemplates, newTemplate],
      }));
      try {
        await dbService.saveContractTemplate(newTemplate);
      } catch (error) {
        set((state) => ({
          contractTemplates: state.contractTemplates.filter((t) => t.id !== newTemplate.id),
          error: 'Failed to add contract template',
        }));
      }
    },
    updateContractTemplate: async (id, template) => {
      const updatedData = { ...template, updatedAt: new Date().toISOString() };
      const previousState = get().contractTemplates;
      set((state) => ({
        contractTemplates: state.contractTemplates.map((t) =>
          t.id === id ? { ...t, ...updatedData } : t
        ),
      }));
      try {
        await dbService.saveContractTemplate({ ...updatedData, id });
      } catch (error) {
        set({ contractTemplates: previousState, error: 'Failed to update contract template' });
      }
    },
    deleteContractTemplate: async (id) => {
      const previousState = get().contractTemplates;
      set((state) => ({
        contractTemplates: state.contractTemplates.filter((t) => t.id !== id),
      }));
      try {
        await dbService.deleteContractTemplate(id);
      } catch (error) {
        set({ contractTemplates: previousState, error: 'Failed to delete contract template' });
      }
    },

    addSmartMeter: async (meter) => {
      const newMeter = {
        ...meter,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        smartMeters: [...state.smartMeters, newMeter],
      }));
      try {
        await dbService.saveSmartMeter(newMeter);
      } catch (error) {
        set((state) => ({
          smartMeters: state.smartMeters.filter((m) => m.id !== newMeter.id),
          error: 'Failed to add smart meter',
        }));
      }
    },
    updateSmartMeter: async (id, meter) => {
      const updatedData = { ...meter, updatedAt: new Date().toISOString() };
      const previousState = get().smartMeters;
      set((state) => ({
        smartMeters: state.smartMeters.map((m) =>
          m.id === id ? { ...m, ...updatedData } : m
        ),
      }));
      try {
        await dbService.saveSmartMeter({ ...updatedData, id });
      } catch (error) {
        set({ smartMeters: previousState, error: 'Failed to update smart meter' });
      }
    },
    deleteSmartMeter: async (id) => {
      const previousState = get().smartMeters;
      set((state) => ({
        smartMeters: state.smartMeters.filter((m) => m.id !== id),
      }));
      try {
        await dbService.deleteSmartMeter(id);
      } catch (error) {
        set({ smartMeters: previousState, error: 'Failed to delete smart meter' });
      }
    },

    addMeterReading: async (reading) => {
      const newReading = {
        ...reading,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        meterReadings: [...state.meterReadings, newReading],
      }));
      try {
        await dbService.saveMeterReading(newReading);
      } catch (error) {
        set((state) => ({
          meterReadings: state.meterReadings.filter((r) => r.id !== newReading.id),
          error: 'Failed to add meter reading',
        }));
      }
    },
    updateMeterReading: async (id, reading) => {
      const updatedData = { ...reading, updatedAt: new Date().toISOString() };
      const previousState = get().meterReadings;
      set((state) => ({
        meterReadings: state.meterReadings.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveMeterReading({ ...updatedData, id });
      } catch (error) {
        set({ meterReadings: previousState, error: 'Failed to update meter reading' });
      }
    },
    deleteMeterReading: async (id) => {
      const previousState = get().meterReadings;
      set((state) => ({
        meterReadings: state.meterReadings.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteMeterReading(id);
      } catch (error) {
        set({ meterReadings: previousState, error: 'Failed to delete meter reading' });
      }
    },

    addMeterReadingRule: async (rule) => {
      const newRule = {
        ...rule,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        meterReadingRules: [...state.meterReadingRules, newRule],
      }));
      try {
        await dbService.saveMeterReadingRule(newRule);
      } catch (error) {
        set((state) => ({
          meterReadingRules: state.meterReadingRules.filter((r) => r.id !== newRule.id),
          error: 'Failed to add meter reading rule',
        }));
      }
    },
    updateMeterReadingRule: async (id, rule) => {
      const updatedData = { ...rule, updatedAt: new Date().toISOString() };
      const previousState = get().meterReadingRules;
      set((state) => ({
        meterReadingRules: state.meterReadingRules.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveMeterReadingRule({ ...updatedData, id });
      } catch (error) {
        set({ meterReadingRules: previousState, error: 'Failed to update meter reading rule' });
      }
    },
    deleteMeterReadingRule: async (id) => {
      const previousState = get().meterReadingRules;
      set((state) => ({
        meterReadingRules: state.meterReadingRules.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteMeterReadingRule(id);
      } catch (error) {
        set({ meterReadingRules: previousState, error: 'Failed to delete meter reading rule' });
      }
    },

    addLandlord: async (landlord) => {
      const newLandlord = {
        ...landlord,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        landlords: [...state.landlords, newLandlord],
      }));
      try {
        await dbService.saveLandlord(newLandlord);
      } catch (error) {
        set((state) => ({
          landlords: state.landlords.filter((l) => l.id !== newLandlord.id),
          error: 'Failed to add landlord',
        }));
      }
    },
    updateLandlord: async (id, landlord) => {
      const updatedData = { ...landlord, updatedAt: new Date().toISOString() };
      const previousState = get().landlords;
      set((state) => ({
        landlords: state.landlords.map((l) =>
          l.id === id ? { ...l, ...updatedData } : l
        ),
      }));
      try {
        await dbService.saveLandlord({ ...updatedData, id });
      } catch (error) {
        set({ landlords: previousState, error: 'Failed to update landlord' });
      }
    },
    deleteLandlord: async (id) => {
      const previousState = get().landlords;
      set((state) => ({
        landlords: state.landlords.filter((l) => l.id !== id),
      }));
      try {
        await dbService.deleteLandlord(id);
      } catch (error) {
        set({ landlords: previousState, error: 'Failed to delete landlord' });
      }
    },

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

    addFeeSetting: async (setting) => {
      const newSetting = {
        ...setting,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        feeSettings: [...state.feeSettings, newSetting],
      }));
      try {
        await dbService.saveFeeSetting(newSetting);
      } catch (error) {
        set((state) => ({
          feeSettings: state.feeSettings.filter((s) => s.id !== newSetting.id),
          error: 'Failed to add fee setting',
        }));
      }
    },
    updateFeeSetting: async (id, setting) => {
      const updatedData = { ...setting, updatedAt: new Date().toISOString() };
      const previousState = get().feeSettings;
      set((state) => ({
        feeSettings: state.feeSettings.map((s) =>
          s.id === id ? { ...s, ...updatedData } : s
        ),
      }));
      try {
        await dbService.saveFeeSetting({ ...updatedData, id });
      } catch (error) {
        set({ feeSettings: previousState, error: 'Failed to update fee setting' });
      }
    },
    deleteFeeSetting: async (id) => {
      const previousState = get().feeSettings;
      set((state) => ({
        feeSettings: state.feeSettings.filter((s) => s.id !== id),
      }));
      try {
        await dbService.deleteFeeSetting(id);
      } catch (error) {
        set({ feeSettings: previousState, error: 'Failed to delete fee setting' });
      }
    },

    addBillGenerationRule: async (rule) => {
      const newRule = {
        ...rule,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        billGenerationRules: [...state.billGenerationRules, newRule],
      }));
      try {
        await dbService.saveBillGenerationRule(newRule);
      } catch (error) {
        set((state) => ({
          billGenerationRules: state.billGenerationRules.filter((r) => r.id !== newRule.id),
          error: 'Failed to add bill generation rule',
        }));
      }
    },
    updateBillGenerationRule: async (id, rule) => {
      const updatedData = { ...rule, updatedAt: new Date().toISOString() };
      const previousState = get().billGenerationRules;
      set((state) => ({
        billGenerationRules: state.billGenerationRules.map((r) =>
          r.id === id ? { ...r, ...updatedData } : r
        ),
      }));
      try {
        await dbService.saveBillGenerationRule({ ...updatedData, id });
      } catch (error) {
        set({ billGenerationRules: previousState, error: 'Failed to update bill generation rule' });
      }
    },
    deleteBillGenerationRule: async (id) => {
      const previousState = get().billGenerationRules;
      set((state) => ({
        billGenerationRules: state.billGenerationRules.filter((r) => r.id !== id),
      }));
      try {
        await dbService.deleteBillGenerationRule(id);
      } catch (error) {
        set({ billGenerationRules: previousState, error: 'Failed to delete bill generation rule' });
      }
    },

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

    generateRentReceipts: () => {
      const { contracts, rentReceipts, addRentReceipt, properties, tenants } = get();
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();
      const receiptMonth = `${currentYear}-${currentMonth.toString().padStart(2, '0')}`;

      contracts.forEach(contract => {
        if (contract.status === '有效') {
          const existingReceipt = rentReceipts.find(
            r => r.contractId === contract.id && r.month === receiptMonth
          );
          if (existingReceipt) {
            return;
          }

          const property = properties.find(p => p.id === contract.propertyId);
          const tenant = tenants.find(t => t.id === contract.tenantId);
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
