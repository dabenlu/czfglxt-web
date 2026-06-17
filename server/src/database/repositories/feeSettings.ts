// Fee settings repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { FeeSetting } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'fee_settings',
  columns: [
    'property_id', 'water_rate', 'electricity_rate', 'internet_amount',
    'sanitation_amount', 'property_fee_amount', 'effective_date'
  ]
};

export class FeeSettingsRepository extends GenericRepository<FeeSetting> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find fee settings by property ID
  findByPropertyId(propertyId: string): FeeSetting | undefined {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const row = stmt.get(propertyId) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Get latest effective settings for a property
  getLatestByPropertyId(propertyId: string): FeeSetting | undefined {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE property_id = ? ORDER BY effective_date DESC LIMIT 1`
    );
    const row = stmt.get(propertyId) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Find settings by effective date
  findByEffectiveDate(effectiveDate: string): FeeSetting[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE effective_date <= ? ORDER BY effective_date DESC`
    );
    const rows = stmt.all(effectiveDate) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get all settings for a property ordered by effective date
  getHistoryByPropertyId(propertyId: string): FeeSetting[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE property_id = ? ORDER BY effective_date DESC`
    );
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createFeeSettingsRepository(db: Database.Database): FeeSettingsRepository {
  return new FeeSettingsRepository(db);
}
