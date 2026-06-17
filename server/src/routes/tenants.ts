// Tenants routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createTenantsRepository } from '../database/repositories/tenants';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/tenants - Get all tenants
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createTenantsRepository(db);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const allTenants = repo.getAll();
    const total = allTenants.length;
    const tenants = allTenants.slice(offset, offset + limit);

    res.json({
      data: tenants,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tenants error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/tenants/:id - Get single tenant
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createTenantsRepository(db);

    const tenant = repo.getById(req.params.id);

    if (!tenant) {
      res.status(404).json({ error: 'Tenant not found' });
      return;
    }

    res.json({ data: tenant });
  } catch (error) {
    console.error('Get tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/tenants - Create tenant (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createTenantsRepository(db);

    const { name, phone, gender, idCard, propertyId, status } = req.body;

    if (!name || !phone || !gender || !idCard) {
      res.status(400).json({ error: 'Missing required fields: name, phone, gender, idCard' });
      return;
    }

    const tenant = repo.create({
      name,
      phone,
      gender,
      idCard,
      propertyId: propertyId || '',
      status: status || 'active'
    });

    res.status(201).json({ data: tenant });
  } catch (error) {
    console.error('Create tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/tenants/:id - Update tenant (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createTenantsRepository(db);

    const tenant = repo.update(req.params.id, req.body);

    if (!tenant) {
      res.status(404).json({ error: 'Tenant not found' });
      return;
    }

    res.json({ data: tenant });
  } catch (error) {
    console.error('Update tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/tenants/:id - Delete tenant (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createTenantsRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Tenant not found' });
      return;
    }

    res.json({ data: { message: 'Tenant deleted successfully' } });
  } catch (error) {
    console.error('Delete tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
