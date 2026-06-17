// Tenants repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { Tenant } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'tenants',
  columns: ['name', 'phone', 'gender', 'id_card', 'property_id', 'status']
};

export class TenantsRepository extends GenericRepository<Tenant> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get tenants by property
  getByProperty(propertyId: string): Tenant[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get tenants by status
  getByStatus(status: string): Tenant[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Search tenants by name or phone
  search(query: string): Tenant[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE name LIKE ? OR phone LIKE ?`
    );
    const searchTerm = `%${query}%`;
    const rows = stmt.all(searchTerm, searchTerm) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get tenant by phone
  getByPhone(phone: string): Tenant | undefined {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE phone = ?`);
    const row = stmt.get(phone) as any;
    return row ? this.parseRow(row) : undefined;
  }
}

export function createTenantsRepository(db: Database.Database): TenantsRepository {
  return new TenantsRepository(db);
}
