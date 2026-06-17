// Users repository

import { GenericRepository, RepositoryConfig } from '../repository';
import { User } from '../types';
import Database from 'better-sqlite3';
import { crypto } from '../../utils/crypto';

const config: RepositoryConfig = {
  tableName: 'users',
  columns: ['username', 'password', 'name', 'phone', 'email', 'role']
};

export class UsersRepository extends GenericRepository<User> {
  constructor(db: Database.Database) {
    super(db, config);
  }

  // Find user by username
  findByUsername(username: string): User | undefined {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE username = ?`);
    const row = stmt.get(username) as any;
    return row ? this.parseRow(row) : undefined;
  }

  // Verify password
  verifyPassword(user: User, password: string): boolean {
    return crypto.verifyPassword(password, user.password);
  }

  // Create user with hashed password
  createUser(data: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'password'> & { password: string }): User {
    const hashedPassword = crypto.hashPassword(data.password);
    const userData = {
      ...data,
      password: hashedPassword
    };
    return this.create(userData as any);
  }

  // Update user password
  updatePassword(id: string, newPassword: string): boolean {
    const hashedPassword = crypto.hashPassword(newPassword);
    const stmt = this.db.prepare(
      `UPDATE ${this.tableName} SET password = ?, updated_at = ? WHERE id = ?`
    );
    const result = stmt.run(hashedPassword, new Date().toISOString(), id);
    return result.changes > 0;
  }

  // Get users by role
  getByRole(role: string): User[] {
    const stmt = this.db.prepare(`SELECT * FROM ${this.tableName} WHERE role = ?`);
    const rows = stmt.all(role) as any[];
    return rows.map(row => this.parseRow(row));
  }
}

export function createUsersRepository(db: Database.Database): UsersRepository {
  return new UsersRepository(db);
}
