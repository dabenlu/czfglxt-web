// Utility bills repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { UtilityBill } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'utility_bills',
  columns: [
    'property_id', 'tenant_id', 'contract_id', 'period', 'start_date', 'end_date',
    'previous_water_meter', 'current_water_meter', 'previous_electricity_meter', 'current_electricity_meter',
    'electricity_usage', 'water_usage', 'electricity_rate', 'water_rate',
    'electricity_amount', 'water_amount', 'total_amount', 'status', 'due_date', 'payment_date'
  ]
};

export class UtilityBillsRepository extends GenericRepository<UtilityBill> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get utility bills by property
  getByProperty(propertyId: string): UtilityBill[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get utility bills by tenant
  getByTenant(tenantId: string): UtilityBill[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE tenant_id = ?`);
    const rows = stmt.all(tenantId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get utility bills by contract
  getByContract(contractId: string): UtilityBill[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE contract_id = ?`);
    const rows = stmt.all(contractId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get utility bills by status
  getByStatus(status: string): UtilityBill[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get utility bills by period
  getByPeriod(period: string): UtilityBill[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE period = ?`);
    const rows = stmt.all(period) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createUtilityBillsRepository(db: Database.Database): UtilityBillsRepository {
  return new UtilityBillsRepository(db);
}