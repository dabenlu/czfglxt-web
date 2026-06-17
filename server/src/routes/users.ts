// Users routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createUsersRepository } from '../database/repositories/users';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/users - Get all users (requires admin permission)
router.get('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }

    const db = getDatabase();
    const repo = createUsersRepository(db);

    const role = req.query.role as string;

    let users;
    if (role) {
      users = repo.getByRole(role);
    } else {
      users = repo.getAll();
    }

    // Remove passwords from response
    const sanitizedUsers = users.map(user => {
      const { password, ...rest } = user;
      return rest;
    });

    res.json({ data: sanitizedUsers });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/users/:id - Get single user
router.get('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createUsersRepository(db);

    const user = repo.getById(req.params.id);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Remove password from response
    const { password, ...sanitizedUser } = user;
    res.json({ data: sanitizedUser });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/users - Create user (requires admin permission)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }

    const db = getDatabase();
    const repo = createUsersRepository(db);

    const { username, password, name, phone, email, role } = req.body;

    if (!username || !password || !name || !phone || !email || !role) {
      res.status(400).json({ error: 'Missing required fields: username, password, name, phone, email, role' });
      return;
    }

    const existingUser = repo.findByUsername(username);
    if (existingUser) {
      res.status(400).json({ error: 'Username already exists' });
      return;
    }

    const user = repo.createUser({
      username,
      password,
      name,
      phone,
      email,
      role
    });

    // Remove password from response
    const { password: _, ...sanitizedUser } = user;
    res.status(201).json({ data: sanitizedUser });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/users/:id - Update user (requires admin permission)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }

    const db = getDatabase();
    const repo = createUsersRepository(db);

    // Prevent password update through this endpoint
    const { password, ...updateData } = req.body;

    if (password) {
      res.status(400).json({ error: 'Password cannot be updated through this endpoint. Use /api/users/:id/password instead.' });
      return;
    }

    const user = repo.update(req.params.id, updateData);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Remove password from response
    const { password: _, ...sanitizedUser } = user;
    res.json({ data: sanitizedUser });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/users/:id/password - Update user password (requires admin permission)
router.put('/:id/password', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }

    const db = getDatabase();
    const repo = createUsersRepository(db);

    const { newPassword } = req.body;

    if (!newPassword) {
      res.status(400).json({ error: 'Missing required field: newPassword' });
      return;
    }

    const success = repo.updatePassword(req.params.id, newPassword);

    if (!success) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ data: { message: 'Password updated successfully' } });
  } catch (error) {
    console.error('Update user password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/users/:id - Delete user (requires admin permission)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }

    const db = getDatabase();
    const repo = createUsersRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ data: { message: 'User deleted successfully' } });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
