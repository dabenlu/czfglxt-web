// Meter readings repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { MeterReading } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'meter_readings',
  columns: [
    'meter_id', 'meter_number', 'meter_type', 'property_id', 'raw_value',
    'raw_data', 'reading_date', 'reading_type', 'rule_id'
  ]
};

export class MeterReadingsRepository extends GenericRepository<MeterReading> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find readings by meter ID
  findByMeterId(meterId: string): MeterReading[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_id = ? ORDER BY reading_date DESC`);
    const rows = stmt.all(meterId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find readings by property ID
  findByPropertyId(propertyId: string): MeterReading[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ? ORDER BY reading_date DESC`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find readings by date range
  findByDateRange(startDate: string, endDate: string): MeterReading[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE reading_date >= ? AND reading_date <= ? ORDER BY reading_date DESC`
    );
    const rows = stmt.all(startDate, endDate) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find readings by meter ID and date range
  findByMeterIdAndDateRange(meterId: string, startDate: string, endDate: string): MeterReading[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE meter_id = ? AND reading_date >= ? AND reading_date <= ? ORDER BY reading_date DESC`
    );
    const rows = stmt.all(meterId, startDate, endDate) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find readings by reading type
  findByReadingType(readingType: string): MeterReading[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE reading_type = ? ORDER BY reading_date DESC`);
    const rows = stmt.all(readingType) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get latest reading by meter ID
  getLatestByMeterId(meterId: string): MeterReading | undefined {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE meter_id = ? ORDER BY reading_date DESC LIMIT 1`
    );
    const row = stmt.get(meterId) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Get readings by meter type
  findByMeterType(meterType: string): MeterReading[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_type = ? ORDER BY reading_date DESC`);
    const rows = stmt.all(meterType) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createMeterReadingsRepository(db: Database.Database): MeterReadingsRepository {
  return new MeterReadingsRepository(db);
}
