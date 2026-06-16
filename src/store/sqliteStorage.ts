import { StateStorage } from 'zustand/middleware';

const STORAGE_KEY = 'app-storage';

// 需要持久化的字段（包括数组字段和标量字段）
const PERSISTED_KEYS = [
  'users', 'properties', 'tenants', 'landlords', 'contracts',
  'rentRecords', 'rentReceipts', 'utilityBills', 'equipment',
  'maintenanceRecords', 'contractTemplates', 'smartMeters',
  'meterReadings', 'meterReadingRules', 'feeSettings',
  'billGenerationRules', 'activeSmartMeterTab', 'meterOrder',
  'isActivated', 'user', 'isAuthenticated'
];

export const sqliteStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      // 优先从 SQLite 读取（SQLite 是真实持久化存储）
      if ((window as any).electronDB) {
        try {
          const result = await (window as any).electronDB.exportAll();
          if (result && result.success && result.data) {
            const data = result.data;
            // 合并 localStorage 中的非数组字段（如 activeSmartMeterTab 可能存在于 localStorage）
            let localData: any = {};
            try {
              const localRaw = localStorage.getItem(name);
              if (localRaw) {
                const parsed = JSON.parse(localRaw);
                localData = parsed?.state || {};
              }
            } catch (e) {
              // ignore
            }

            // 合并：SQLite 数据优先，localStorage 补充缺失字段
            const merged: any = { ...localData, ...data };

            // 确保 activeSmartMeterTab 有默认值
            if (!merged.activeSmartMeterTab) {
              merged.activeSmartMeterTab = 'reading';
            }

            const serialized = JSON.stringify({ state: merged, version: 0 });

            // 同步更新 localStorage 缓存
            try {
              localStorage.setItem(name, serialized);
            } catch (e) {
              // ignore
            }

            return serialized;
          }
        } catch (dbError) {
          console.warn('[Storage] SQLite read failed, falling back to localStorage:', dbError);
        }
      }

      // SQLite 不可用时从 localStorage 读取
      return localStorage.getItem(name);
    } catch (error) {
      console.error('[Storage] getItem error:', error);
      return localStorage.getItem(name);
    }
  },

  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      // 先存 localStorage（同步缓存，保证下次读取速度）
      localStorage.setItem(name, value);

      // 再异步写入 SQLite
      if ((window as any).electronDB) {
        try {
          const parsed = JSON.parse(value);
          const stateData = parsed?.state || parsed;

          if (stateData && typeof stateData === 'object') {
            // 构造要导入 SQLite 的数据对象 - 包含所有需要持久化的字段
            const toImport: any = {};

            for (const key of PERSISTED_KEYS) {
              if (stateData[key] !== undefined) {
                toImport[key] = stateData[key];
              }
            }

            // 同时也把整个 state 保存到 app_state 表（以防遗漏）
            if ((window as any).electronDB.saveAppState) {
              try {
                await (window as any).electronDB.saveAppState(name, JSON.stringify(stateData));
              } catch (e) {
                console.warn('[Storage] saveAppState failed:', e);
              }
            }

            if (Object.keys(toImport).length > 0) {
              await (window as any).electronDB.importAll(toImport);
            }
          }
        } catch (saveError) {
          console.warn('[Storage] SQLite save failed (data still in localStorage):', saveError);
        }
      }
    } catch (error) {
      console.error('[Storage] setItem error:', error);
    }
  },

  removeItem: async (name: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(name);
      if ((window as any).electronDB) {
        // 清空 SQLite 中的所有业务数据
        const tables = [
          'users', 'properties', 'tenants', 'landlords', 'contracts',
          'rentRecords', 'rentReceipts', 'utilityBills', 'equipment',
          'maintenanceRecords', 'contractTemplates', 'smartMeters',
          'meterReadings', 'meterReadingRules', 'feeSettings',
          'billGenerationRules'
        ];
        for (const table of tables) {
          try {
            await (window as any).electronDB.clear(table);
          } catch (e) {
            console.warn(`[Storage] Clear ${table} failed:`, e);
          }
        }
        // 同时清空 app_state
        if ((window as any).electronDB.clearAppState) {
          try {
            await (window as any).electronDB.clearAppState(name);
          } catch (e) {
            // ignore
          }
        }
      }
    } catch (error) {
      console.error('[Storage] removeItem error:', error);
    }
  },
};

export const migrateFromLocalStorage = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !(window as any).electronDB) {
    return false;
  }

  try {
    const localData = localStorage.getItem(STORAGE_KEY);
    if (!localData) return false;

    const parsed = JSON.parse(localData);
    if (parsed?.state) {
      const filtered: any = {};
      for (const key of PERSISTED_KEYS) {
        if (parsed.state[key] !== undefined) {
          filtered[key] = parsed.state[key];
        }
      }
      await (window as any).electronDB.importAll(filtered);
      return true;
    }
    return false;
  } catch (error) {
    console.error('[Storage] Migration failed:', error);
    return false;
  }
};
