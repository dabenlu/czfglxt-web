// Crypto utilities for password hashing and random UUID generation

import { randomBytes, createHash } from 'crypto';

// Generate a random UUID
export function randomUUID(): string {
  return randomBytes(16).toString('hex').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
}

// Simple password hashing using SHA-256
export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

// Verify password against hash
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export const crypto = {
  randomUUID,
  hashPassword,
  verifyPassword
};
