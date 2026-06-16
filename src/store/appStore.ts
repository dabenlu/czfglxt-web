import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppState } from '../types';
import meterStatusManager from '../utils/meterStatusManager';
import { sqliteStorage } from './sqliteStorage';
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

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const useAppStore = create<AppState>()(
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
    landlords: initialLandlords,
    feeSettings: initialFeeSettings,
    billGenerationRules: initialBillGenerationRules,
    activeSmartMeterTab: 'reading',
    meterOrder: [],
    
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
              lastCheckTime: new Date().toISOString()  // 更新最后检查时间
            } : m
          ),
        }));
        return statusResult;
      }
      return null;
    },
    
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
    
    addContractTemplate: (template) => set((state) => ({
      contractTemplates: [...state.contractTemplates, {
        ...template,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }],
    })),
    updateContractTemplate: (id, template) => set((state) => ({
      contractTemplates: state.contractTemplates.map((t) =>
        t.id === id ? { ...t, ...template, updatedAt: new Date().toISOString() } : t
      ),
    })),
    deleteContractTemplate: (id) => set((state) => ({
      contractTemplates: state.contractTemplates.filter((t) => t.id !== id),
    })),
    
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
  }),
  {
    name: 'app-storage',
    storage: createJSONStorage(() => sqliteStorage),
    partialize: (state) => state,
  }
));
