// Rent receipts routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createRentReceiptsRepository } from '../database/repositories/rentReceipts';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/rent-receipts - Get all rent receipts
router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createRentReceiptsRepository(db);
    const receipts = repo.getAll();
    res.json({ data: receipts });
  } catch (error) {
    console.error('Get rent receipts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/rent-receipts/:id - Get single rent receipt
router.get('/:id', (req: Request<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentReceiptsRepository(db);
    const receipt = repo.getById(id);

    if (!receipt) {
      res.status(404).json({ error: 'Rent receipt not found' });
      return;
    }

    res.json({ data: receipt });
  } catch (error) {
    console.error('Get rent receipt error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/rent-receipts - Create rent receipt (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createRentReceiptsRepository(db);
    const receipt = repo.create(req.body);
    res.status(201).json({ data: receipt });
  } catch (error) {
    console.error('Create rent receipt error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// PUT /api/rent-receipts/:id - Update rent receipt (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentReceiptsRepository(db);
    const updated = repo.update(id, req.body);

    if (!updated) {
      res.status(404).json({ error: 'Rent receipt not found' });
      return;
    }

    res.json({ data: updated });
  } catch (error) {
    console.error('Update rent receipt error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// DELETE /api/rent-receipts/:id - Delete rent receipt (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentReceiptsRepository(db);
    const deleted = repo.delete(id);

    if (!deleted) {
      res.status(404).json({ error: 'Rent receipt not found' });
      return;
    }

    res.json({ data: { id } });
  } catch (error) {
    console.error('Delete rent receipt error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;