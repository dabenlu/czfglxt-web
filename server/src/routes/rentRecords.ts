// Rent records routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createRentRecordsRepository } from '../database/repositories/rentRecords';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/rent-records - Get all rent records
router.get('/', (_req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createRentRecordsRepository(db);
    const records = repo.getAll();
    res.json({ data: records });
  } catch (error) {
    console.error('Get rent records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/rent-records/:id - Get single rent record
router.get('/:id', (req: Request<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentRecordsRepository(db);
    const record = repo.getById(id);

    if (!record) {
      res.status(404).json({ error: 'Rent record not found' });
      return;
    }

    res.json({ data: record });
  } catch (error) {
    console.error('Get rent record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/rent-records - Create rent record (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createRentRecordsRepository(db);
    const record = repo.create(req.body);
    res.status(201).json({ data: record });
  } catch (error) {
    console.error('Create rent record error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// PUT /api/rent-records/:id - Update rent record (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentRecordsRepository(db);
    const updated = repo.update(id, req.body);

    if (!updated) {
      res.status(404).json({ error: 'Rent record not found' });
      return;
    }

    res.json({ data: updated });
  } catch (error) {
    console.error('Update rent record error:', error);
    res.status(400).json({ error: 'Bad request' });
  }
});

// DELETE /api/rent-records/:id - Delete rent record (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest<{ id: string }>, res: Response): void => {
  try {
    const id = req.params.id;
    const db = getDatabase();
    const repo = createRentRecordsRepository(db);
    const deleted = repo.delete(id);

    if (!deleted) {
      res.status(404).json({ error: 'Rent record not found' });
      return;
    }

    res.json({ data: { id } });
  } catch (error) {
    console.error('Delete rent record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;