// Meter reading rules repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { MeterReadingRule } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'meter_reading_rules',
  columns: [
    'name', 'meter_id', 'property_id', 'meter_type', 'reading_time',
    'cycle', 'week_day', 'month_day', 'use_last_day', 'active'
  ]
};

export class MeterReadingRulesRepository extends GenericRepository<MeterReadingRule> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find rules by meter ID
  findByMeterId(meterId: string): MeterReadingRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_id = ?`);
    const rows = stmt.all(meterId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find rules by property ID
  findByPropertyId(propertyId: string): MeterReadingRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find rules by meter type
  findByMeterType(meterType: string): MeterReadingRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE meter_type = ?`);
    const rows = stmt.all(meterType) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find active rules
  findActive(): MeterReadingRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE active = 1`);
    const rows = stmt.all() as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find rules by cycle
  findByCycle(cycle: string): MeterReadingRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE cycle = ?`);
    const rows = stmt.all(cycle) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Toggle rule active status
  toggleActive(id: string): boolean {
    const rule = this.getById(id);
    if (!rule) return false;

    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET active = ?, updated_at = ? WHERE id = ?`
    );
    const result = stmt.run(rule.active ? 0 : 1, new Date().toISOString(), id);
    return result.changes > 0;
  }
}

export function createMeterReadingRulesRepository(db: Database.Database): MeterReadingRulesRepository {
  return new MeterReadingRulesRepository(db);
}
