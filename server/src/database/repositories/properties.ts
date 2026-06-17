// Properties repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { Property } from '../types';
import Database from 'better-sqlite3';

const config: RepositoryConfig = {
  tableName: 'properties',
  columns: ['name', 'address', 'type', 'area', 'layout', 'status', 'facilities'],
  jsonColumns: ['facilities']
};

export class PropertiesRepository extends GenericRepository<Property> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Get properties by status
  getByStatus(status: string): Property[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE status = ?`);
    const rows = stmt.all(status) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get properties by type
  getByType(type: string): Property[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE type = ?`);
    const rows = stmt.all(type) as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Search properties by name or address
  search(query: string): Property[] {
    const stmt = this.db.prepare(
      `SELECT * FROM ${this.tableName} WHERE name LIKE ? OR address LIKE ?`
    );
    const searchTerm = `%${query}%`;
    const rows = stmt.all(searchTerm, searchTerm) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createPropertiesRepository(db: Database.Database): PropertiesRepository {
  return new PropertiesRepository(db);
}
