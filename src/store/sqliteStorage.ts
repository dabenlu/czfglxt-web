import { StateStorage } from 'zustand/middleware';
import { dbService } from '../services/dbService';

const STORAGE_KEY = 'app-storage';

export const sqliteStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === 'undefined') {
      return null;
    }
    
    if (window.electronDB) {
      try {
        const data = await dbService.exportAll();
        return JSON.stringify({
          state: data,
          version: 0
        });
      } catch (error) {
        console.error('Failed to get data from SQLite:', error);
        return null;
      }
    }
    
    return localStorage.getItem(name);
  },
  
  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }
    
    if (window.electronDB) {
      try {
        const parsed = JSON.parse(value);
        if (parsed?.state) {
          await dbService.importAll(parsed.state);
        }
        return;
      } catch (error) {
        console.error('Failed to save data to SQLite:', error);
      }
    }
    
    localStorage.setItem(name, value);
  },
  
  removeItem: async (name: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }
    
    if (window.electronDB) {
      try {
        const tables = [
          'properties', 'tenants', 'landlords', 'contracts',
          'rentRecords', 'rentReceipts', 'utilityBills', 'equipment',
          'maintenanceRecords', 'contractTemplates', 'smartMeters',
          'meterReadings', 'meterReadingRules', 'feeSettings', 'billGenerationRules'
        ];
        
        for (const table of tables) {
          await dbService.setAll(table as any, []);
        }
        return;
      } catch (error) {
        console.error('Failed to clear SQLite data:', error);
      }
    }
    
    localStorage.removeItem(name);
  },
};

export const migrateFromLocalStorage = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !window.electronDB) {
    return false;
  }
  
  try {
    const localData = localStorage.getItem(STORAGE_KEY);
    if (!localData) {
      return false;
    }
    
    const parsed = JSON.parse(localData);
    if (parsed?.state) {
      await dbService.importAll(parsed.state);
      localStorage.removeItem(STORAGE_KEY);
      console.log('Data migrated from localStorage to SQLite');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to migrate data:', error);
    return false;
  }
};
