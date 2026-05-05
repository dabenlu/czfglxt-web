const TABLE_MAP = {
  users: 'users',
  properties: 'properties',
  tenants: 'tenants',
  landlords: 'landlords',
  contracts: 'contracts',
  rentRecords: 'rent_records',
  rentReceipts: 'rent_receipts',
  utilityBills: 'utility_bills',
  equipment: 'equipment',
  maintenanceRecords: 'maintenance_records',
  contractTemplates: 'contract_templates',
  smartMeters: 'smart_meters',
  meterReadings: 'meter_readings',
  meterReadingRules: 'meter_reading_rules',
  feeSettings: 'fee_settings',
  billGenerationRules: 'bill_generation_rules',
};

const STORAGE_KEY = 'app-storage';

const isElectron = (): boolean => {
  return typeof window !== 'undefined' && typeof window.electronDB !== 'undefined';
};

const getLocalStorageData = (): Record<string, any> => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

const setLocalStorageData = (data: Record<string, any>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const dbService = {
  async getAll(table: keyof typeof TABLE_MAP): Promise<any[]> {
    if (isElectron() && window.electronDB) {
      const dbTable = TABLE_MAP[table];
      const result = await window.electronDB.getAll(dbTable);
      if (result.success) {
        return result.data || [];
      }
      console.error('DB Error:', result.error);
      return [];
    }
    
    const data = getLocalStorageData();
    return data[table] || [];
  },

  async setAll(table: keyof typeof TABLE_MAP, items: any[]): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const dbTable = TABLE_MAP[table];
      await window.electronDB.clear(dbTable);
      if (items.length > 0) {
        const result = await window.electronDB.bulkInsert(dbTable, items);
        return result.success;
      }
      return true;
    }
    
    const data = getLocalStorageData();
    data[table] = items;
    setLocalStorageData(data);
    return true;
  },

  async insert(table: keyof typeof TABLE_MAP, item: any): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const dbTable = TABLE_MAP[table];
      const result = await window.electronDB.insert(dbTable, item);
      return result.success;
    }
    
    const data = getLocalStorageData();
    if (!data[table]) {
      data[table] = [];
    }
    data[table].push(item);
    setLocalStorageData(data);
    return true;
  },

  async update(table: keyof typeof TABLE_MAP, id: string, item: any): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const dbTable = TABLE_MAP[table];
      const result = await window.electronDB.update(dbTable, id, item);
      return result.success;
    }
    
    const data = getLocalStorageData();
    if (data[table]) {
      const index = data[table].findIndex((i: any) => i.id === id);
      if (index !== -1) {
        data[table][index] = { ...data[table][index], ...item };
        setLocalStorageData(data);
      }
    }
    return true;
  },

  async delete(table: keyof typeof TABLE_MAP, id: string): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const dbTable = TABLE_MAP[table];
      const result = await window.electronDB.delete(dbTable, id);
      return result.success;
    }
    
    const data = getLocalStorageData();
    if (data[table]) {
      data[table] = data[table].filter((i: any) => i.id !== id);
      setLocalStorageData(data);
    }
    return true;
  },

  async exportAll(): Promise<Record<string, any[]>> {
    if (isElectron() && window.electronDB) {
      const result = await window.electronDB.exportAll();
      if (result.success && result.data) {
        return result.data;
      }
      console.error('Export failed:', result.error);
      return {};
    }
    
    return getLocalStorageData();
  },

  async importAll(data: Record<string, any[]>): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const result = await window.electronDB.importAll(data);
      if (!result.success) {
        console.error('Import failed:', result.error);
      }
      return result.success;
    }
    
    setLocalStorageData(data);
    return true;
  },

  async getSetting(key: string): Promise<string | null> {
    if (isElectron() && window.electronDB) {
      const result = await window.electronDB.getSetting(key);
      return result.success ? result.data || null : null;
    }
    
    const data = getLocalStorageData();
    return data.settings?.[key] || null;
  },

  async setSetting(key: string, value: string): Promise<boolean> {
    if (isElectron() && window.electronDB) {
      const result = await window.electronDB.setSetting(key, value);
      return result.success;
    }
    
    const data = getLocalStorageData();
    if (!data.settings) {
      data.settings = {};
    }
    data.settings[key] = value;
    setLocalStorageData(data);
    return true;
  },
};
