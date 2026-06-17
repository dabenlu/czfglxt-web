import { useEffect, useState } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { dbService } from '../services/dbService';

let isDataLoaded = false;
let isSyncing = false;
let settings: Array<{key: string, value: string}> = []; // 缓存settings数据

export const useDatabaseInit = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const setProperties = useAppStore((state) => state.setProperties);
  const setTenants = useAppStore((state) => state.setTenants);
  const setContracts = useAppStore((state) => state.setContracts);
  const setRentRecords = useAppStore((state) => state.setRentRecords);
  const setEquipment = useAppStore((state) => state.setEquipment);
  const setMaintenanceRecords = useAppStore((state) => state.setMaintenanceRecords);
  const setUtilityBills = useAppStore((state) => state.setUtilityBills);
  const setRentReceipts = useAppStore((state) => state.setRentReceipts);
  const setContractTemplates = useAppStore((state) => state.setContractTemplates);
  const setSmartMeters = useAppStore((state) => state.setSmartMeters);
  const setMeterReadings = useAppStore((state) => state.setMeterReadings);
  const setMeterReadingRules = useAppStore((state) => state.setMeterReadingRules);
  const setLandlords = useAppStore((state) => state.setLandlords);
  const setFeeSettings = useAppStore((state) => state.setFeeSettings);
  const setBillGenerationRules = useAppStore((state) => state.setBillGenerationRules);
  const setAuthUsers = useAuthStore((state) => state.setUsers);
  const setIsActivated = useAuthStore((state) => state.setIsActivated);

  useEffect(() => {
    const initData = async () => {
      try {
        console.log('[DB Init] Starting initialization...');
        isSyncing = true;
        
        const data = await dbService.exportAll();
        console.log('[DB Init] Loaded data:', data);
        
        // 缓存settings数据
        if (data.settings) {
          settings = data.settings;
          // 从settings中加载isActivated
          const activatedSetting = data.settings.find((s: any) => s.key === 'isActivated');
          if (activatedSetting && activatedSetting.value === 'true') {
            setIsActivated(true);
          }
        }
        
        if (data.users && data.users.length > 0) {
          console.log('[DB Init] Setting users:', data.users.length);
          setAuthUsers(data.users);
        }
        if (data.properties && data.properties.length > 0) setProperties(data.properties);
        if (data.tenants && data.tenants.length > 0) setTenants(data.tenants);
        if (data.contracts && data.contracts.length > 0) setContracts(data.contracts);
        if (data.rentRecords && data.rentRecords.length > 0) setRentRecords(data.rentRecords);
        if (data.equipment && data.equipment.length > 0) setEquipment(data.equipment);
        if (data.maintenanceRecords && data.maintenanceRecords.length > 0) setMaintenanceRecords(data.maintenanceRecords);
        if (data.utilityBills && data.utilityBills.length > 0) setUtilityBills(data.utilityBills);
        if (data.rentReceipts && data.rentReceipts.length > 0) setRentReceipts(data.rentReceipts);
        if (data.contractTemplates && data.contractTemplates.length > 0) setContractTemplates(data.contractTemplates);
        if (data.smartMeters && data.smartMeters.length > 0) setSmartMeters(data.smartMeters);
        if (data.meterReadings && data.meterReadings.length > 0) setMeterReadings(data.meterReadings);
        if (data.meterReadingRules && data.meterReadingRules.length > 0) setMeterReadingRules(data.meterReadingRules);
        if (data.landlords && data.landlords.length > 0) setLandlords(data.landlords);
        if (data.feeSettings && data.feeSettings.length > 0) setFeeSettings(data.feeSettings);
        if (data.billGenerationRules && data.billGenerationRules.length > 0) setBillGenerationRules(data.billGenerationRules);
        
        isDataLoaded = true;
        isSyncing = false;
        console.log('[DB Init] Initialization complete');
        setIsInitialized(true);
      } catch (err) {
        console.error('[DB Init] Failed:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsInitialized(true);
        isSyncing = false;
      }
    };
    
    initData();
  }, []);

  return { isInitialized, error };
};

let saveTimeout: ReturnType<typeof setTimeout> | null = null;

export const useDatabaseSync = () => {
  // 使用浅层订阅来监听状态变化
  const isActivated = useAuthStore((state) => state.isActivated);
  
  // 监听isActivated变化，更新settings缓存
  useEffect(() => {
    const existingIndex = settings.findIndex(s => s.key === 'isActivated');
    if (existingIndex >= 0) {
      settings[existingIndex].value = isActivated ? 'true' : 'false';
    } else {
      settings.push({ key: 'isActivated', value: isActivated ? 'true' : 'false' });
    }
  }, [isActivated]);

  // 监听程序即将退出事件
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).electronDB?.onWillQuit) {
      (window as any).electronDB.onWillQuit(async () => {
        console.log('[DB] App will quit, forcing save...');
        await forceSaveToDatabase();
      });
    }
  }, []);
  
  // 使用 Zustand 的 subscribe 来监听状态变化
  useEffect(() => {
    if (!isDataLoaded) return;
    
    const unsubscribe = useAppStore.subscribe(() => {
      if (isSyncing) return;
      
      if (saveTimeout) {
        clearTimeout(saveTimeout);
      }
      
      saveTimeout = setTimeout(async () => {
        try {
          isSyncing = true;
          console.log('[DB Sync] Saving data...');
          const appState = useAppStore.getState();
          const authState = useAuthStore.getState();
          await dbService.importAll({
            properties: appState.properties,
            tenants: appState.tenants,
            contracts: appState.contracts,
            rentRecords: appState.rentRecords,
            equipment: appState.equipment,
            maintenanceRecords: appState.maintenanceRecords,
            utilityBills: appState.utilityBills,
            rentReceipts: appState.rentReceipts,
            contractTemplates: appState.contractTemplates,
            smartMeters: appState.smartMeters,
            meterReadings: appState.meterReadings,
            meterReadingRules: appState.meterReadingRules,
            landlords: appState.landlords,
            feeSettings: appState.feeSettings,
            billGenerationRules: appState.billGenerationRules,
            users: authState.users,
            settings: settings,
          });
          console.log('[DB Sync] Save complete');
          isSyncing = false;
        } catch (err) {
          console.error('[DB Sync] Failed:', err);
          isSyncing = false;
        }
      }, 1000);
    });
    
    return () => {
      unsubscribe();
      if (saveTimeout) {
        clearTimeout(saveTimeout);
      }
    };
  }, []);
};

export const forceSaveToDatabase = async () => {
  const appState = useAppStore.getState();
  const authState = useAuthStore.getState();
  
  try {
    console.log('[DB Force Save] Saving all data...');
    await dbService.importAll({
      properties: appState.properties,
      tenants: appState.tenants,
      contracts: appState.contracts,
      rentRecords: appState.rentRecords,
      equipment: appState.equipment,
      maintenanceRecords: appState.maintenanceRecords,
      utilityBills: appState.utilityBills,
      rentReceipts: appState.rentReceipts,
      contractTemplates: appState.contractTemplates,
      smartMeters: appState.smartMeters,
      meterReadings: appState.meterReadings,
      meterReadingRules: appState.meterReadingRules,
      landlords: appState.landlords,
      feeSettings: appState.feeSettings,
      billGenerationRules: appState.billGenerationRules,
      users: authState.users,
      settings: settings, // 包含settings数据
    });
    console.log('[DB Force Save] Complete');
    return true;
  } catch (err) {
    console.error('[DB Force Save] Failed:', err);
    return false;
  }
};
