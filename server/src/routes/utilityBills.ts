// Utility bills routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createUtilityBillsRepository } from '../database/repositories/utilityBills';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/utility-bills - Get all utility bills
router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createUtilityBillsRepository(db);
    const bills = repo.getAll();
    res.json({ data: bills });
  } catch (error) {
    console.error('Get utility bills error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/utility-bills/:id - Get single utility bill
router.get('/:id', (req: Request<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createUtilityBillsRepository(db);
    const bill = repo.getById(id);

    if (!bill) {
      res.status(404).json({ error: 'Utility bill not found' });
      return;
    }

    res.json({ data: bill });
  } catch (error) {
    console.error('Get utility bill error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/utility-bills - Create utility bill (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createUtilityBillsRepository(db);
    const bill = repo.create(req.body);
    res.status(201).json({ data: bill });
  } catch (error) {
    console.error('Create utility bill error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// PUT /api/utility-bills/:id - Update utility bill (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createUtilityBillsRepository(db);
    const updated = repo.update(id, req.body);

    if (!updated) {
      res.status(404).json({ error: 'Utility bill not found' });
      return;
    }

    res.json({ data: updated });
  } catch (error) {
    console.error('Update utility bill error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// DELETE /api/utility-bills/:id - Delete utility bill (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createUtilityBillsRepository(db);
    const deleted = repo.delete(id);

    if (!deleted) {
      res.status(404).json({ error: 'Utility bill not found' });
      return;
    }

    res.json({ data: { id } });
  } catch (error) {
    console.error('Delete utility bill error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;