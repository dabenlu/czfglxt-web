// Contracts repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { Contract } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'contracts',
  columns: [
    'property_id', 'tenant_id', 'landlord_id', 'contract_number', 'template_id',
    'start_date', 'end_date', 'monthly_rent', 'deposit', 'payment_cycle', 'status',
    'terms', 'initial_water_meter', 'initial_electricity_meter', 'facilities',
    'bill_generation_day', 'bill_payment_due_day', 'included_utilities',
    'water_rate', 'electricity_rate', 'internet_amount', 'sanitation_amount',
    'property_fee_amount'
  ],
  jsonColumns: ['facilities', 'included_utilities']
};

export class ContractsRepository extends GenericRepository<Contract> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get contracts by property
  getByProperty(propertyId: string): Contract[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get contracts by tenant
  getByTenant(tenantId: string): Contract[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE tenant_id = ?`);
    const rows = stmt.all(tenantId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get contracts by landlord
  getByLandlord(landlordId: string): Contract[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE landlord_id = ?`);
    const rows = stmt.all(landlordId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get contracts by status
  getByStatus(status: string): Contract[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get active contracts
  getActive(): Contract[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE status = 'active'`
    );
    const rows = stmt.all() as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get expired contracts
  getExpired(): Contract[] {
    const now = new Date().toISOString();
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE end_date < ? AND status = 'active'`
    );
    const rows = stmt.all(now) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get contract by contract number
  getByContractNumber(contractNumber: string): Contract | undefined {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE contract_number = ?`
    );
    const row = stmt.get(contractNumber) as any;
    return row ? this.parseRow(row) : undefined;
  }
}

export function createContractsRepository(db: Database.Database): ContractsRepository {
  return new ContractsRepository(db);
}
