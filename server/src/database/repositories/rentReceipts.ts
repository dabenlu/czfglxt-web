// Rent receipts repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { RentReceipt } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'rent_receipts',
  columns: [
    'property_id', 'tenant_id', 'contract_id', 'month', 'period_type', 'period',
    'property_number', 'rent_amount', 'water_usage', 'water_rate', 'water_amount',
    'electricity_usage', 'electricity_rate', 'electricity_amount',
    'internet_amount', 'sanitation_amount', 'property_fee_amount',
    'total_amount', 'status', 'issue_date', 'payment_date'
  ]
};

export class RentReceiptsRepository extends GenericRepository<RentReceipt> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get rent receipts by property
  getByProperty(propertyId: string): RentReceipt[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent receipts by tenant
  getByTenant(tenantId: string): RentReceipt[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE tenant_id = ?`);
    const rows = stmt.all(tenantId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent receipts by contract
  getByContract(contractId: string): RentReceipt[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE contract_id = ?`);
    const rows = stmt.all(contractId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent receipts by status
  getByStatus(status: string): RentReceipt[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get rent receipts by month
  getByMonth(month: string): RentReceipt[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE month = ?`);
    const rows = stmt.all(month) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createRentReceiptsRepository(db: Database.Database): RentReceiptsRepository {
  return new RentReceiptsRepository(db);
}