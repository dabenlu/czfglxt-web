// Equipment routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createEquipmentRepository } from '../database/repositories/equipment';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/equipment - Get all equipment
router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createEquipmentRepository(db);
    const equipment = repo.getAll();
    res.json({ data: equipment });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/equipment/:id - Get single equipment
router.get('/:id', (req: Request<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createEquipmentRepository(db);
    const equipment = repo.getById(id);

    if (!equipment) {
      res.status(404).json({ error: 'Equipment not found' });
      return;
    }

    res.json({ data: equipment });
  } catch (error) {
    console.error('Get equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/equipment - Create equipment (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createEquipmentRepository(db);
    const equipment = repo.create(req.body);
    res.status(201).json({ data: equipment });
  } catch (error) {
    console.error('Create equipment error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// PUT /api/equipment/:id - Update equipment (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createEquipmentRepository(db);
    const updated = repo.update(id, req.body);

    if (!updated) {
      res.status(404).json({ error: 'Equipment not found' });
      return;
    }

    res.json({ data: updated });
  } catch (error) {
    console.error('Update equipment error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// DELETE /api/equipment/:id - Delete equipment (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createEquipmentRepository(db);
    const deleted = repo.delete(id);

    if (!deleted) {
      res.status(404).json({ error: 'Equipment not found' });
      return;
    }

    res.json({ data: { id } });
  } catch (error) {
    console.error('Delete equipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;