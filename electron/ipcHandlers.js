const { ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const { getDatabase } = require('./database');
const meterService = require('./meterService');

let isQuitting = false;

const snakeToCamel = (str) => str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());

const camelToSnake = (str) => str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const transformKeys = (obj, transformer) => {
  if (Array.isArray(obj)) {
    return obj.map(item => transformKeys(item, transformer));
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      acc[transformer(key)] = transformKeys(obj[key], transformer);
      return acc;
    }, {});
  }
  return obj;
};

const TABLE_COLUMNS = {
  users: ['id', 'username', 'password', 'name', 'phone', 'email', 'role', 'created_at', 'updated_at'],
  properties: ['id', 'name', 'address', 'type', 'area', 'layout', 'status', 'facilities', 'created_at', 'updated_at'],
  tenants: ['id', 'name', 'phone', 'gender', 'id_card', 'property_id', 'status', 'created_at', 'updated_at'],
  landlords: ['id', 'name', 'phone', 'id_card', 'bank_name', 'bank_account', 'created_at', 'updated_at'],
  contracts: ['id', 'property_id', 'tenant_id', 'landlord_id', 'contract_number', 'template_id', 'start_date', 'end_date', 'monthly_rent', 'deposit', 'payment_cycle', 'status', 'terms', 'initial_water_meter', 'initial_electricity_meter', 'facilities', 'bill_generation_day', 'bill_payment_due_day', 'included_utilities', 'water_rate', 'electricity_rate', 'internet_amount', 'sanitation_amount', 'property_fee_amount', 'created_at', 'updated_at'],
  rent_records: ['id', 'tenant_id', 'property_id', 'amount', 'due_date', 'payment_date', 'status', 'month', 'created_at', 'updated_at'],
  rent_receipts: ['id', 'tenant_id', 'property_id', 'property_number', 'month', 'period', 'period_type', 'start_date', 'end_date', 'rent_amount', 'water_amount', 'electricity_amount', 'internet_amount', 'sanitation_amount', 'property_fee_amount', 'total_amount', 'bill_date', 'issue_date', 'payment_date', 'status', 'water_usage', 'electricity_usage', 'created_at', 'updated_at'],
  utility_bills: ['id', 'tenant_id', 'property_id', 'property_number', 'start_date', 'end_date', 'water_usage', 'water_rate', 'water_amount', 'electricity_usage', 'electricity_rate', 'electricity_amount', 'total_amount', 'bill_date', 'issue_date', 'payment_date', 'status', 'created_at', 'updated_at'],
  equipment: ['id', 'name', 'type', 'property_id', 'status', 'purchase_date', 'warranty_end_date', 'created_at', 'updated_at'],
  maintenance_records: ['id', 'equipment_id', 'property_id', 'description', 'date', 'cost', 'status', 'created_at', 'updated_at'],
  contract_templates: ['id', 'name', 'content', 'created_at', 'updated_at'],
  smart_meters: ['id', 'meter_number', 'meter_type', 'property_id', 'protocol', 'port', 'ip_address', 'device_address', 'baud_rate', 'slave_id', 'status', 'last_reading', 'created_at', 'updated_at'],
  meter_readings: ['id', 'meter_id', 'meter_number', 'meter_type', 'property_id', 'raw_value', 'raw_data', 'reading_date', 'reading_type', 'rule_id', 'created_at', 'updated_at'],
  meter_reading_rules: ['id', 'meter_id', 'property_id', 'meter_type', 'frequency', 'month_day', 'week_day', 'active', 'created_at', 'updated_at'],
  settings: ['key', 'value'],
  fee_settings: ['id', 'name', 'type', 'rate', 'fixed_amount', 'calculation_type', 'created_at', 'updated_at'],
  bill_generation_rules: ['id', 'name', 'property_id', 'rule_type', 'generation_day', 'due_day', 'auto_generate', 'active', 'created_at', 'updated_at'],
};

const JSON_FIELDS = ['facilities', 'included_utilities', 'terms'];

function prepareValue(value, columnName) {
  if (value === undefined || value === null) {
    return null;
  }
  
  if (JSON_FIELDS.includes(columnName) && typeof value !== 'string') {
    return JSON.stringify(value);
  }
  
  return value;
}

const transformDataKeys = (data, toSnake = true) => {
  if (!data || typeof data !== 'object') return data;
  
  const transformer = toSnake ? camelToSnake : snakeToCamel;
  const result = {};
  
  for (const [key, value] of Object.entries(data)) {
    const transformedKey = transformer(key);
    if (Array.isArray(value)) {
      result[transformedKey] = value.map(item => {
        if (typeof item === 'object' && item !== null) {
          return transformKeys(item, transformer);
        }
        return item;
      });
    } else {
      result[transformedKey] = value;
    }
  }
  
  return result;
};

function registerIpcHandlers() {
  // 先注册不依赖数据库的 handler
  ipcMain.handle('app:getVersion', () => {
    const { app } = require('electron');
    return app.getVersion();
  });
  // 先注册不依赖数据库的 handler（表具通信）
  ipcMain.handle('meter:read', async (event, options) => {
    try {
      console.log('[IPC] 读取表具:', options);
      const result = await meterService.readMeter(options);
      return result;
    } catch (error) {
      console.error('[IPC] 读取表具失败:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('meter:checkConnection', async (event, options) => {
    try {
      const result = await meterService.checkConnection(options.host, options.port, options.timeout);
      return result;
    } catch (error) {
      return { success: false, connected: false, error: error.message };
    }
  });

  ipcMain.handle('meter:warmup', async (event, host, port) => {
    try {
      await meterService.warmupConnection(host, port);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // 然后注册数据库相关的 handler
  let db = null;
  try {
    db = getDatabase();
  } catch (e) {
    console.error('[IPC] Failed to get database, some handlers will not work:', e.message);
  }

  ipcMain.handle('db:isQuitting', () => {
    return isQuitting;
  });

  ipcMain.handle('db:setQuitting', (event, value) => {
    isQuitting = value;
  });

  ipcMain.handle('db:getAll', (event, table) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare(`SELECT * FROM ${table}`);
      return { success: true, data: stmt.all() };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:getById', (event, table, id) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare(`SELECT * FROM ${table} WHERE id = ?`);
      return { success: true, data: stmt.get(id) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:insert', (event, table, data) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const columns = Object.keys(data).join(', ');
      const placeholders = Object.keys(data).map(() => '?').join(', ');
      const values = Object.values(data);
      const stmt = db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`);
      stmt.run(...values);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:update', (event, table, id, data) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
      const values = [...Object.values(data), id];
      const stmt = db.prepare(`UPDATE ${table} SET ${setClause} WHERE id = ?`);
      stmt.run(...values);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:delete', (event, table, id) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare(`DELETE FROM ${table} WHERE id = ?`);
      stmt.run(id);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:clear', (event, table) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      db.exec(`DELETE FROM ${table}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:bulkInsert', (event, table, items) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      if (items.length === 0) return { success: true };

      const columns = Object.keys(items[0]).join(', ');
      const placeholders = Object.keys(items[0]).map(() => '?').join(', ');
      const stmt = db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${placeholders})`);

      const insertMany = db.transaction((items) => {
        for (const item of items) {
          stmt.run(...Object.values(item));
        }
      });

      insertMany(items);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:execute', (event, sql, params) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare(sql);
      if (params) {
        stmt.run(...params);
      } else {
        stmt.run();
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:query', (event, sql, params) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare(sql);
      if (params) {
        return { success: true, data: stmt.all(...params) };
      }
      return { success: true, data: stmt.all() };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:getSetting', (event, key) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
      const result = stmt.get(key);
      return { success: true, data: result ? result.value : null };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:setSetting', (event, key, value) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
      stmt.run(key, value);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:exportAll', async () => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      const tables = [
        'users', 'properties', 'tenants', 'landlords', 'contracts',
        'rent_records', 'rent_receipts', 'utility_bills', 'equipment',
        'maintenance_records', 'contract_templates', 'smart_meters',
        'meter_readings', 'meter_reading_rules', 'settings',
        'fee_settings', 'bill_generation_rules'
      ];
      
      const data = {};
      for (const table of tables) {
        const stmt = db.prepare(`SELECT * FROM ${table}`);
        data[table] = stmt.all();
      }
      
      const parseJsonFields = (item) => {
        if (!item || typeof item !== 'object') return item;
        for (const field of JSON_FIELDS) {
          if (item[field] && typeof item[field] === 'string') {
            try {
              item[field] = JSON.parse(item[field]);
            } catch (e) {
              console.warn(`Failed to parse JSON field ${field}:`, item[field]);
            }
          }
        }
        return item;
      };
      
      for (const table of tables) {
        if (Array.isArray(data[table])) {
          data[table] = data[table].map(parseJsonFields);
        }
      }
      
      console.log('[IPC] Raw data from DB:', JSON.stringify(data.users, null, 2));
      const transformedData = transformDataKeys(data, false);
      console.log('[IPC] Transformed data:', JSON.stringify(transformedData.users, null, 2));
      
      return { success: true, data: transformedData };
    } catch (error) {
      console.error('[IPC] Export error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('db:importAll', async (event, data) => {
    if (!db) return { success: false, error: '数据库未初始化' };
    try {
      console.log('[IPC] Import called with data:', JSON.stringify(data.users, null, 2));
      const transformedData = transformDataKeys(data, true);
      console.log('[IPC] Transformed for DB:', JSON.stringify(transformedData.users, null, 2));
      
      const tables = [
        'users', 'properties', 'tenants', 'landlords', 'contracts',
        'rent_records', 'rent_receipts', 'utility_bills', 'equipment',
        'maintenance_records', 'contract_templates', 'smart_meters',
        'meter_readings', 'meter_reading_rules', 'settings',
        'fee_settings', 'bill_generation_rules'
      ];
      
      for (const table of tables) {
        const tableData = transformedData[table];
        
        if (tableData && Array.isArray(tableData)) {
          console.log(`[IPC] Processing table ${table}: ${tableData.length} records`);
          
          db.exec(`DELETE FROM ${table}`);
          
          if (tableData.length > 0) {
            const validColumns = TABLE_COLUMNS[table] || Object.keys(tableData[0]);
            const filteredData = tableData.map(item => {
              const filtered = {};
              for (const col of validColumns) {
                if (item[col] !== undefined) {
                  filtered[col] = prepareValue(item[col], col);
                }
              }
              return filtered;
            });
            
            if (filteredData.length > 0) {
              const columns = Object.keys(filteredData[0]);
              const placeholders = columns.map(() => '?').join(', ');
              const stmt = db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`);
              
              const insertMany = db.transaction((items) => {
                for (const item of items) {
                  const values = columns.map(col => item[col]);
                  stmt.run(...values);
                }
              });
              
              insertMany(filteredData);
              console.log(`[IPC] Inserted ${filteredData.length} records into ${table}`);
            }
          }
        }
      }
      
      db.pragma('wal_checkpoint(TRUNCATE)');
      
      return { success: true };
    } catch (error) {
      console.error('[IPC] Import error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('meter:closeAll', async () => {
    meterService.closeAllConnections();
    return { success: true };
  });

  // 自动备份API
  ipcMain.handle('backup:selectDirectory', async () => {
    try {
      const result = await dialog.showOpenDialog({
        title: '选择备份目录',
        properties: ['openDirectory', 'createDirectory']
      });
      if (result.canceled || result.filePaths.length === 0) {
        return { success: false, canceled: true };
      }
      return { success: true, directory: result.filePaths[0] };
    } catch (error) {
      console.error('[Backup] selectDirectory error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('backup:writeFile', async (event, directory, filename, content) => {
    try {
      if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
      }
      const filePath = path.join(directory, filename);
      fs.writeFileSync(filePath, content, 'utf-8');
      return { success: true, filePath };
    } catch (error) {
      console.error('[Backup] writeFile error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('backup:listFiles', async (event, directory) => {
    try {
      if (!directory || !fs.existsSync(directory)) {
        return { success: true, files: [] };
      }
      const files = fs.readdirSync(directory)
        .filter(f => f.startsWith('rental-backup') && f.endsWith('.json'))
        .map(f => {
          const filePath = path.join(directory, f);
          const stat = fs.statSync(filePath);
          return {
            filename: f,
            filePath: filePath,
            size: stat.size,
            mtime: stat.mtime.toISOString()
          };
        })
        .sort((a, b) => new Date(b.mtime) - new Date(a.mtime));
      return { success: true, files };
    } catch (error) {
      console.error('[Backup] listFiles error:', error);
      return { success: false, error: error.message, files: [] };
    }
  });

  ipcMain.handle('backup:deleteFile', async (event, filePath) => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return { success: true };
    } catch (error) {
      console.error('[Backup] deleteFile error:', error);
      return { success: false, error: error.message };
    }
  });
}

module.exports = { registerIpcHandlers };
