const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const os = require('os');

function getDatabasePath() {
  const userDataPath = os.homedir() + '/Library/Application Support/dbl-rental-management-system';
  return path.join(userDataPath, 'rental.db');
}

function snakeToCamel(str) {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
}

function camelToSnake(str) {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function transformKeys(obj, transformer) {
  if (Array.isArray(obj)) {
    return obj.map(item => transformKeys(item, transformer));
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      acc[transformer(key)] = transformKeys(obj[key], transformer);
      return acc;
    }, {});
  }
  return obj;
}

const backupFile = path.join(__dirname, 'rental-backup-2026-05-03.json');
const dbPath = getDatabasePath();

console.log('Backup file:', backupFile);
console.log('Database path:', dbPath);

if (!fs.existsSync(backupFile)) {
  console.error('Backup file not found!');
  process.exit(1);
}

if (!fs.existsSync(dbPath)) {
  console.error('Database file not found!');
  process.exit(1);
}

const backupData = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
const data = backupData.data;

console.log('Loaded backup data with', Object.keys(data).length, 'tables');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

const tables = [
  'users', 'properties', 'tenants', 'landlords', 'contracts',
  'rent_records', 'rent_receipts', 'utility_bills', 'equipment',
  'maintenance_records', 'contract_templates', 'smart_meters',
  'meter_readings', 'meter_reading_rules', 'fee_settings',
  'bill_generation_rules'
];

for (const table of tables) {
  const camelTable = table.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
  const tableData = data[camelTable] || data[table];
  
  if (tableData && tableData.length > 0) {
    console.log(`Importing ${table}: ${tableData.length} records`);
    
    db.exec(`DELETE FROM ${table}`);
    
    const sample = tableData[0];
    const columns = Object.keys(sample).map(camelToSnake);
    const placeholders = columns.map(() => '?').join(', ');
    
    const stmt = db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`);
    
    for (const item of tableData) {
      const transformed = transformKeys(item, camelToSnake);
      const values = columns.map(col => transformed[col]);
      stmt.run(values);
    }
    
    console.log(`  ✓ Imported ${tableData.length} records to ${table}`);
  } else {
    console.log(`  - Skipping ${table} (no data)`);
  }
}

db.pragma('wal_checkpoint(TRUNCATE)');
db.close();

console.log('\n✅ Import completed successfully!');
console.log('You can now restart the application.');
