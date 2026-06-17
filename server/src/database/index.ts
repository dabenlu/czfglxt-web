// Database initialization and management

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

// Initialize the database
export function initDatabase(dbPath?: string): Database.Database {
  if (db) return db;

  const finalPath = dbPath || path.join(process.cwd(), 'data', 'rental.db');
  
  // Ensure the directory exists
  const dbDir = path.dirname(finalPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  db = new Database(finalPath);
  db.pragma('journal_mode = WAL');
  
  createTables(db);
  
  return db;
}

// Get the database instance
export function getDatabase(): Database.Database {
  if (!db) {
    return initDatabase();
  }
  return db;
}

// Close the database connection
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// Create all tables
function createTables(database: Database.Database): void {
  // Properties table
  database.exec(`
    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      type TEXT NOT NULL,
      area REAL NOT NULL,
      layout TEXT NOT NULL,
      status TEXT NOT NULL,
      facilities TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Tenants table
  database.exec(`
    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      gender TEXT NOT NULL,
      id_card TEXT NOT NULL,
      property_id TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Equipment table
  database.exec(`
    CREATE TABLE IF NOT EXISTS equipment (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      property_id TEXT NOT NULL,
      status TEXT NOT NULL,
      purchase_date TEXT NOT NULL,
      warranty_end_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Rent records table
  database.exec(`
    CREATE TABLE IF NOT EXISTS rent_records (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      property_id TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      payment_date TEXT,
      status TEXT NOT NULL,
      month TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (tenant_id) REFERENCES tenants(id),
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Maintenance records table
  database.exec(`
    CREATE TABLE IF NOT EXISTS maintenance_records (
      id TEXT PRIMARY KEY,
      equipment_id TEXT,
      property_id TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      cost REAL NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Contracts table
  database.exec(`
    CREATE TABLE IF NOT EXISTS contracts (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      landlord_id TEXT NOT NULL,
      contract_number TEXT NOT NULL UNIQUE,
      template_id TEXT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      monthly_rent REAL NOT NULL,
      deposit REAL NOT NULL,
      payment_cycle TEXT NOT NULL,
      status TEXT NOT NULL,
      terms TEXT NOT NULL,
      initial_water_meter REAL NOT NULL,
      initial_electricity_meter REAL NOT NULL,
      facilities TEXT,
      bill_generation_day INTEGER,
      bill_payment_due_day INTEGER,
      included_utilities TEXT,
      water_rate REAL,
      electricity_rate REAL,
      internet_amount REAL,
      sanitation_amount REAL,
      property_fee_amount REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id),
      FOREIGN KEY (tenant_id) REFERENCES tenants(id),
      FOREIGN KEY (landlord_id) REFERENCES landlords(id)
    )
  `);

  // Utility bills table
  database.exec(`
    CREATE TABLE IF NOT EXISTS utility_bills (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      contract_id TEXT NOT NULL,
      period TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      previous_water_meter REAL NOT NULL,
      current_water_meter REAL NOT NULL,
      previous_electricity_meter REAL NOT NULL,
      current_electricity_meter REAL NOT NULL,
      electricity_usage REAL NOT NULL,
      water_usage REAL NOT NULL,
      electricity_rate REAL NOT NULL,
      water_rate REAL NOT NULL,
      electricity_amount REAL NOT NULL,
      water_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL,
      due_date TEXT NOT NULL,
      payment_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id),
      FOREIGN KEY (tenant_id) REFERENCES tenants(id),
      FOREIGN KEY (contract_id) REFERENCES contracts(id)
    )
  `);

  // Rent receipts table
  database.exec(`
    CREATE TABLE IF NOT EXISTS rent_receipts (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      contract_id TEXT NOT NULL,
      month TEXT NOT NULL,
      period_type TEXT NOT NULL,
      period TEXT NOT NULL,
      property_number TEXT NOT NULL,
      rent_amount REAL NOT NULL,
      water_usage REAL NOT NULL,
      water_rate REAL NOT NULL,
      water_amount REAL NOT NULL,
      electricity_usage REAL NOT NULL,
      electricity_rate REAL NOT NULL,
      electricity_amount REAL NOT NULL,
      internet_amount REAL NOT NULL,
      sanitation_amount REAL NOT NULL,
      property_fee_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      payment_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id),
      FOREIGN KEY (tenant_id) REFERENCES tenants(id),
      FOREIGN KEY (contract_id) REFERENCES contracts(id)
    )
  `);

  // Users table
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Smart meters table
  database.exec(`
    CREATE TABLE IF NOT EXISTS smart_meters (
      id TEXT PRIMARY KEY,
      meter_number TEXT NOT NULL UNIQUE,
      meter_type TEXT NOT NULL,
      property_id TEXT NOT NULL,
      protocol TEXT NOT NULL,
      port TEXT,
      baud_rate INTEGER,
      slave_id INTEGER,
      ip_address TEXT,
      device_address TEXT,
      status TEXT NOT NULL,
      last_check_time TEXT,
      last_reading REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Meter reading rules table
  database.exec(`
    CREATE TABLE IF NOT EXISTS meter_reading_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      meter_id TEXT,
      property_id TEXT,
      meter_type TEXT NOT NULL,
      reading_time TEXT NOT NULL,
      cycle TEXT NOT NULL,
      week_day INTEGER,
      month_day INTEGER,
      use_last_day INTEGER,
      active INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (meter_id) REFERENCES smart_meters(id),
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Meter readings table
  database.exec(`
    CREATE TABLE IF NOT EXISTS meter_readings (
      id TEXT PRIMARY KEY,
      meter_id TEXT NOT NULL,
      meter_number TEXT NOT NULL,
      meter_type TEXT NOT NULL,
      property_id TEXT NOT NULL,
      raw_value REAL NOT NULL,
      raw_data TEXT,
      reading_date TEXT NOT NULL,
      reading_type TEXT NOT NULL,
      rule_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (meter_id) REFERENCES smart_meters(id),
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Landlords table
  database.exec(`
    CREATE TABLE IF NOT EXISTS landlords (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      id_card TEXT NOT NULL,
      bank_name TEXT,
      bank_account TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Contract templates table
  database.exec(`
    CREATE TABLE IF NOT EXISTS contract_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Fee settings table
  database.exec(`
    CREATE TABLE IF NOT EXISTS fee_settings (
      id TEXT PRIMARY KEY,
      property_id TEXT NOT NULL,
      water_rate REAL NOT NULL,
      electricity_rate REAL NOT NULL,
      internet_amount REAL NOT NULL,
      sanitation_amount REAL NOT NULL,
      property_fee_amount REAL NOT NULL,
      effective_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (property_id) REFERENCES properties(id)
    )
  `);

  // Bill generation rules table
  database.exec(`
    CREATE TABLE IF NOT EXISTS bill_generation_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      cycle TEXT NOT NULL,
      generation_day INTEGER NOT NULL,
      is_enabled INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

export { database } from 'better-sqlite3';
