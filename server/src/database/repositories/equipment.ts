// Equipment repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { Equipment } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'equipment',
  columns: ['name', 'type', 'property_id', 'status', 'purchase_date', 'warranty_end_date']
};

export class EquipmentRepository extends GenericRepository<Equipment> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get equipment by property
  getByProperty(propertyId: string): Equipment[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get equipment by type
  getByType(type: string): Equipment[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE type = ?`);
    const rows = stmt.all(type) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get equipment by status
  getByStatus(status: string): Equipment[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get equipment under warranty
  getUnderWarranty(): Equipment[] {
    const now = new Date().toISOString().split('T')[0];
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE warranty_end_date >= ? AND status != 'discarded'`
    );
    const rows = stmt.all(now) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get equipment with expired warranty
  getExpiredWarranty(): Equipment[] {
    const now = new Date().toISOString().split('T')[0];
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE warranty_end_date < ? AND status != 'discarded'`
    );
    const rows = stmt.all(now) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createEquipmentRepository(db: Database.Database): EquipmentRepository {
  return new EquipmentRepository(db);
}
