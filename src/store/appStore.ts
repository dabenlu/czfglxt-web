import { create } from 'zustand';
import { AppState, Property, Tenant, Equipment, RentRecord, MaintenanceRecord, Contract, UtilityBill, RentReceipt, ContractTemplate, SmartMeter, MeterReading, MeterReadingRule } from '../types';
import { persist } from 'zustand/middleware';
import meterStatusManager from '../utils/meterStatusManager';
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
  initialMaintenanceRecords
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
        const currentProperties = get().properties;
        const newContracts = [...currentContracts];
        const newProperties = [...currentProperties];
        let hasContractChanges = false;
        let hasPropertyChanges = false;
        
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
              hasContractChanges = true;
              
              // 同时更新对应房源的状态为空闲
              const propertyIndex = newProperties.findIndex(p => p.id === contract.propertyId);
              if (propertyIndex !== -1 && newProperties[propertyIndex].status === '已出租') {
                newProperties[propertyIndex] = {
                  ...newProperties[propertyIndex],
                  status: '空闲',
                  updatedAt: new Date().toISOString(),
                };
                hasPropertyChanges = true;
              }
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
                
                hasContractChanges = true;
              }
            }
          }
        });
        
        if (hasContractChanges) {
          set({ contracts: newContracts });
        }
        if (hasPropertyChanges) {
          set({ properties: newProperties });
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
