// Generic CRUD repository base class

import Database from 'better-sqlite3';
import { crypto } from '../utils/crypto';

export interface RepositoryConfig {
  tableName: string;
  columns: string[];
  jsonColumns?: string[];
}

export class GenericRepository<T extends { id: string; createdAt: string; updatedAt: string }> {
  protected db: Database.Database;
  protected tableName: string;
  protected columns: string[];
  protected jsonColumns: string[];

  constructor(db: Database.Database, config: RepositoryConfig) {
    this.db = db;
    this.tableName = config.tableName;
    this.columns = config.columns;
    this.jsonColumns = config.jsonColumns || [];
  }

  // Get all records
  getAll(): T[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName}`);
    const rows = stmt.all() as any[];
    return rows.map(row => this.parseRow(row));
  }

  // Get record by ID
  getById(id: string): T | undefined {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE id = ?`);
    const row = stmt.get(id) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Create a new record
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): T {
    const id = data.id || crypto.randomUUID();
    const now = new Date().toISOString();
    const timestamp = now;

    const rowData: any = { id, created_at: timestamp, updated_at: timestamp };
    
    for (const col of this.columns) {
      const camelCol = this.toCamelCase(col);
      if (camelCol in data) {
        const value = (data as any)[camelCol];
        rowData[col] = this.jsonColumns.includes(camelCol) ? JSON.stringify(value) : value;
      }
    }

    const columnNames = Object.keys(rowData).join(', ');
    const placeholders = Object.keys(rowData).map(() => '?').join(', ');
    const values = Object.values(rowData);

    const stmt = this.db.prepare(
      `INSERT INTO ${this.tableName} (${columnNames}) VALUES (${placeholders})`
    );
    stmt.run(...values);

    return this.getById(id) as T;
  }

  // Update a record
  update(id: string, data: Partial<T>): T | undefined {
    const existing = this.getById(id);
    if (!existing) return undefined;

    const now = new Date().toISOString();
    const rowData: any = { updated_at: now };

    for (const col of this.columns) {
      const camelCol = this.toCamelCase(col);
      if (camelCol in data) {
        const value = (data as any)[camelCol];
        rowData[col] = this.jsonColumns.includes(camelCol) ? JSON.stringify(value) : value;
      }
    }

    const setClause = Object.keys(rowData).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(rowData), id];

    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`
    );
    stmt.run(...values);

    return this.getById(id);
  }

  // Delete a record
  delete(id: string): boolean {
    const stmt = this.db.prepare(`DELETE FROM ${this.tableName} WHERE id = ?`);
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // Convert snake_case to camelCase
  protected toCamelCase(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  // Convert camelCase to snake_case
  protected toSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }

  // Parse row from database (convert snake_case to camelCase, parse JSON fields)
  protected parseRow(row: any): T {
    const result: any = {};
    for (const key of Object.keys(row)) {
      const camelKey = this.toCamelCase(key);
      if (this.jsonColumns.includes(camelKey)) {
        result[camelKey] = row[key] ? JSON.parse(row[key]) : row[key];
      } else {
        result[camelKey] = row[key];
      }
    }
    return result as T;
  }
}
