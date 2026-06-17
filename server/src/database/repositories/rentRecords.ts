// Rent records repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { RentRecord } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'rent_records',
  columns: ['tenant_id', 'property_id', 'amount', 'due_date', 'payment_date', 'status', 'month']
};

export class RentRecordsRepository extends GenericRepository<RentRecord> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get rent records by tenant
  getByTenant(tenantId: string): RentRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE tenant_id = ?`);
    const rows = stmt.all(tenantId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent records by property
  getByProperty(propertyId: string): RentRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent records by status
  getByStatus(status: string): RentRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent records by month
  getByMonth(month: string): RentRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE month = ?`);
    const rows = stmt.all(month) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get overdue rent records
  getOverdue(): RentRecord[] {
    const now = new Date().toISOString().split('T')[0];
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE status != 'paid' AND due_date < ?`
    );
    const rows = stmt.all(now) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createRentRecordsRepository(db: Database.Database): RentRecordsRepository {
  return new RentRecordsRepository(db);
}