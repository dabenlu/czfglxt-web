// Bill generation rules repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { BillGenerationRule } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'bill_generation_rules',
  columns: ['name', 'cycle', 'generation_day', 'is_enabled']
};

export class BillGenerationRulesRepository extends GenericRepository<BillGenerationRule> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find rules by cycle
  findByCycle(cycle: string): BillGenerationRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE cycle = ?`);
    const rows = stmt.all(cycle) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Find enabled rules
  findEnabled(): BillGenerationRule[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE is_enabled = 1`);
    const rows = stmt.all() as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Toggle rule enabled status
  toggleEnabled(id: string): boolean {
    const rule = this.getById(id);
    if (!rule) return false;

    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET is_enabled = ?, updated_at = ? WHERE id = ?`
    );
    const result = stmt.run(rule.isEnabled ? 0 : 1, new Date().toISOString(), id);
    return result.changes > 0;
  }

  // Get rule by generation day and cycle
  findByDayAndCycle(generationDay: number, cycle: string): BillGenerationRule | undefined {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE generation_day = ? AND cycle = ?`
    );
    const row = stmt.get(generationDay, cycle) as any;
    return row ? this.parseRow(row) : undefined;
  }
}

export function createBillGenerationRulesRepository(db: Database.Database): BillGenerationRulesRepository {
  return new BillGenerationRulesRepository(db);
}
