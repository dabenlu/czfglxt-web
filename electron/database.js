const Database = require('better-sqlite3');
const path = require('path');
const { app } = require('electron');
const fs = require('fs');

let db = null;

function getDatabasePath() {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'rental.db');
}

function initDatabase() {
  const dbPath = getDatabasePath();
  const dbDir = path.dirname(dbPath);
  
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  
  createTables();
  return db;
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      phone TEXT,
      email TEXT,
      role TEXT DEFAULT 'staff',
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      type TEXT,
      area REAL,
      layout TEXT,
      status TEXT,
      facilities TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      gender TEXT,
      id_card TEXT,
      property_id TEXT,
      status TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS landlords (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      id_card TEXT,
      bank_name TEXT,
      bank_account TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS contracts (
      id TEXT PRIMARY KEY,
      property_id TEXT,
      tenant_id TEXT,
      landlord_id TEXT,
      contract_number TEXT,
      template_id TEXT,
      start_date TEXT,
      end_date TEXT,
      monthly_rent REAL,
      deposit REAL,
      payment_cycle TEXT,
      status TEXT,
      terms TEXT,
      initial_water_meter REAL,
      initial_electricity_meter REAL,
      facilities TEXT,
      bill_generation_day INTEGER,
      bill_payment_due_day INTEGER,
      included_utilities TEXT,
      water_rate REAL,
      electricity_rate REAL,
      internet_amount REAL,
      sanitation_amount REAL,
      property_fee_amount REAL,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS rent_records (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      property_id TEXT,
      amount REAL,
      due_date TEXT,
      payment_date TEXT,
      status TEXT,
      month TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS rent_receipts (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      property_id TEXT,
      property_number TEXT,
      month TEXT,
      period TEXT,
      period_type TEXT,
      start_date TEXT,
      end_date TEXT,
      rent_amount REAL,
      water_amount REAL,
      electricity_amount REAL,
      internet_amount REAL,
      sanitation_amount REAL,
      property_fee_amount REAL,
      total_amount REAL,
      bill_date TEXT,
      issue_date TEXT,
      payment_date TEXT,
      status TEXT,
      water_usage REAL,
      electricity_usage REAL,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS utility_bills (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      property_id TEXT,
      property_number TEXT,
      start_date TEXT,
      end_date TEXT,
      water_usage REAL,
      water_rate REAL,
      water_amount REAL,
      electricity_usage REAL,
      electricity_rate REAL,
      electricity_amount REAL,
      total_amount REAL,
      bill_date TEXT,
      issue_date TEXT,
      payment_date TEXT,
      status TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS equipment (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT,
      property_id TEXT,
      status TEXT,
      purchase_date TEXT,
      warranty_end_date TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS maintenance_records (
      id TEXT PRIMARY KEY,
      equipment_id TEXT,
      property_id TEXT,
      description TEXT,
      date TEXT,
      cost REAL,
      status TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS contract_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS smart_meters (
      id TEXT PRIMARY KEY,
      meter_number TEXT NOT NULL,
      meter_type TEXT,
      property_id TEXT,
      protocol TEXT,
      port TEXT,
      ip_address TEXT,
      device_address TEXT,
      baud_rate INTEGER,
      slave_id INTEGER,
      status TEXT,
      last_reading REAL,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS meter_readings (
      id TEXT PRIMARY KEY,
      meter_id TEXT,
      meter_number TEXT,
      meter_type TEXT,
      property_id TEXT,
      reading_value REAL,
      raw_value REAL,
      raw_data TEXT,
      reading_date TEXT,
      reading_type TEXT,
      rule_id TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS meter_reading_rules (
      id TEXT PRIMARY KEY,
      meter_id TEXT,
      property_id TEXT,
      meter_type TEXT,
      frequency TEXT,
      month_day INTEGER,
      week_day INTEGER,
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS fee_settings (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      rate REAL,
      fixed_amount REAL,
      calculation_type TEXT,
      created_at TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS bill_generation_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      property_id TEXT,
      rule_type TEXT,
      generation_day INTEGER,
      due_day INTEGER,
      auto_generate INTEGER DEFAULT 1,
      active INTEGER DEFAULT 1,
      created_at TEXT,
      updated_at TEXT
    );
  `);
}

function getDatabase() {
  if (!db) {
    initDatabase();
  }
  return db;
}

function closeDatabase() {
  if (db) {
    try {
      db.pragma('wal_checkpoint(TRUNCATE)');
    } catch (error) {
      console.error('WAL checkpoint failed:', error);
    }
    db.close();
    db = null;
    console.log('Database closed successfully');
  }
}

module.exports = {
  initDatabase,
  getDatabase,
  closeDatabase,
  getDatabasePath
};
