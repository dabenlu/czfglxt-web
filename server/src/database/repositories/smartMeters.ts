// Smart meters repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { SmartMeter } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'smart_meters',
  columns: [
    'meter_number', 'meter_type', 'property_id', 'protocol', 'port',
    'baud_rate', 'slave_id', 'ip_address', 'device_address', 'status',
    'last_check_time', 'last_reading'
  ]
};

export class SmartMetersRepository extends GenericRepository<SmartMeter> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find meter by meter number
  findByMeterNumber(meterNumber: string): SmartMeter | undefined {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_number = ?`);
    const row = stmt.get(meterNumber) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Find meters by property ID
  findByPropertyId(propertyId: string): SmartMeter[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find meters by status
  getByStatus(status: string): SmartMeter[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find meters by type
  getByType(meterType: string): SmartMeter[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_type = ?`);
    const rows = stmt.all(meterType) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Update last reading
  updateLastReading(id: string, lastReading: number, lastCheckTime: string): boolean {
    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET last_reading = ?, last_check_time = ?, updated_at = ? WHERE id = ?`
    );
    const result = stmt.run(lastReading, lastCheckTime, new Date().toISOString(), id);
    return result.changes > 0;
  }

  // Update status
  updateStatus(id: string, status: string): boolean {
    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET status = ?, updated_at = ? WHERE id = ?`
    );
    const result = stmt.run(status, new Date().toISOString(), id);
    return result.changes > 0;
  }
}

export function createSmartMetersRepository(db: Database.Database): SmartMetersRepository {
  return new SmartMetersRepository(db);
}
