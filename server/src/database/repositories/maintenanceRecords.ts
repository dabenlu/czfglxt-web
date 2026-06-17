// Maintenance records repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { MaintenanceRecord } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'maintenance_records',
  columns: ['equipment_id', 'property_id', 'description', 'date', 'cost', 'status']
};

export class MaintenanceRecordsRepository extends GenericRepository<MaintenanceRecord> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get maintenance records by equipment
  getByEquipment(equipmentId: string): MaintenanceRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE equipment_id = ?`);
    const rows = stmt.all(equipmentId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get maintenance records by property
  getByProperty(propertyId: string): MaintenanceRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE property_id = ?`);
    const rows = stmt.all(propertyId) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get maintenance records by status
  getByStatus(status: string): MaintenanceRecord[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get pending maintenance records
  getPending(): MaintenanceRecord[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE status = 'pending' OR status = 'in_progress'`
    );
    const rows = stmt.all() as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get maintenance records by date range
  getByDateRange(startDate: string, endDate: string): MaintenanceRecord[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE date >= ? AND date <= ?`
    );
    const rows = stmt.all(startDate, endDate) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createMaintenanceRecordsRepository(db: Database.Database): MaintenanceRecordsRepository {
  return new MaintenanceRecordsRepository(db);
}