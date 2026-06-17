// Maintenance records routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createMaintenanceRecordsRepository } from '../database/repositories/maintenanceRecords';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/maintenance-records - Get all maintenance records
router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMaintenanceRecordsRepository(db);
    const records = repo.getAll();
    res.json({ data: records });
  } catch (error) {
    console.error('Get maintenance records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/maintenance-records/:id - Get single maintenance record
router.get('/:id', (req: Request<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createMaintenanceRecordsRepository(db);
    const record = repo.getById(id);

    if (!record) {
      res.status(404).json({ error: 'Maintenance record not found' });
      return;
    }

    res.json({ data: record });
  } catch (error) {
    console.error('Get maintenance record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/maintenance-records - Create maintenance record (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMaintenanceRecordsRepository(db);
    const record = repo.create(req.body);
    res.status(201).json({ data: record });
  } catch (error) {
    console.error('Create maintenance record error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// PUT /api/maintenance-records/:id - Update maintenance record (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createMaintenanceRecordsRepository(db);
    const updated = repo.update(id, req.body);

    if (!updated) {
      res.status(404).json({ error: 'Maintenance record not found' });
      return;
    }

    res.json({ data: updated });
  } catch (error) {
    console.error('Update maintenance record error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// DELETE /api/maintenance-records/:id - Delete maintenance record (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createMaintenanceRecordsRepository(db);
    const deleted = repo.delete(id);

    if (!deleted) {
      res.status(404).json({ error: 'Maintenance record not found' });
      return;
    }

    res.json({ data: { id } });
  } catch (error) {
    console.error('Delete maintenance record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;