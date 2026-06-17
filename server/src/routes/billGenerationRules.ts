// Bill generation rules routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createBillGenerationRulesRepository } from '../database/repositories/billGenerationRules';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/bill-generation-rules - Get all bill generation rules
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const cycle = req.query.cycle as string;
    const enabled = req.query.enabled;

    let rules;
    if (cycle) {
      rules = repo.findByCycle(cycle);
    } else if (enabled === 'true') {
      rules = repo.findEnabled();
    } else {
      rules = repo.getAll();
    }

    res.json({ data: rules });
  } catch (error) {
    console.error('Get bill generation rules error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/bill-generation-rules/:id - Get single bill generation rule
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const rule = repo.getById(req.params.id);

    if (!rule) {
      res.status(404).json({ error: 'Bill generation rule not found' });
      return;
    }

    res.json({ data: rule });
  } catch (error) {
    console.error('Get bill generation rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/bill-generation-rules - Create bill generation rule (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const { name, cycle, generationDay, isEnabled } = req.body;

    if (!name || !cycle || generationDay === undefined) {
      res.status(400).json({ error: 'Missing required fields: name, cycle, generationDay' });
      return;
    }

    const existingRule = repo.findByDayAndCycle(generationDay, cycle);
    if (existingRule) {
      res.status(400).json({ error: 'A rule with the same generation day and cycle already exists' });
      return;
    }

    const rule = repo.create({
      name,
      cycle,
      generationDay,
      isEnabled: isEnabled !== undefined ? isEnabled : true
    });

    res.status(201).json({ data: rule });
  } catch (error) {
    console.error('Create bill generation rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/bill-generation-rules/:id - Update bill generation rule (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const rule = repo.update(req.params.id, req.body);

    if (!rule) {
      res.status(404).json({ error: 'Bill generation rule not found' });
      return;
    }

    res.json({ data: rule });
  } catch (error) {
    console.error('Update bill generation rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/bill-generation-rules/:id/toggle - Toggle rule enabled status (requires auth)
router.put('/:id/toggle', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const success = repo.toggleEnabled(req.params.id);

    if (!success) {
      res.status(404).json({ error: 'Bill generation rule not found' });
      return;
    }

    const rule = repo.getById(req.params.id);
    res.json({ data: rule });
  } catch (error) {
    console.error('Toggle bill generation rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/bill-generation-rules/:id - Delete bill generation rule (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createBillGenerationRulesRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Bill generation rule not found' });
      return;
    }

    res.json({ data: { message: 'Bill generation rule deleted successfully' } });
  } catch (error) {
    console.error('Delete bill generation rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
