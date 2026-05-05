export interface DbResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ElectronDB {
  getAll: (table: string) => Promise<DbResult<any[]>>;
  getById: (table: string, id: string) => Promise<DbResult<any>>;
  insert: (table: string, data: Record<string, any>) => Promise<DbResult>;
  update: (table: string, id: string, data: Record<string, any>) => Promise<DbResult>;
  delete: (table: string, id: string) => Promise<DbResult>;
  clear: (table: string) => Promise<DbResult>;
  bulkInsert: (table: string, dataArray: Record<string, any>[]) => Promise<DbResult>;
  execute: (sql: string, params?: any[]) => Promise<DbResult>;
  query: (sql: string, params?: any[]) => Promise<DbResult<any[]>>;
  getSetting: (key: string) => Promise<DbResult<string | null>>;
  setSetting: (key: string, value: string) => Promise<DbResult>;
  exportAll: () => Promise<DbResult<Record<string, any[]>>>;
  importAll: (data: Record<string, any[]>) => Promise<DbResult>;
}

declare global {
  interface Window {
    electronDB?: ElectronDB;
  }
}

export {};
