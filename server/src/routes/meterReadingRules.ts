// Meter reading rules routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createMeterReadingRulesRepository } from '../database/repositories/meterReadingRules';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/meter-reading-rules - Get all meter reading rules
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const meterId = req.query.meterId as string;
    const propertyId = req.query.propertyId as string;
    const meterType = req.query.meterType as string;
    const cycle = req.query.cycle as string;
    const active = req.query.active;

    let rules;
    if (meterId) {
      rules = repo.findByMeterId(meterId);
    } else if (propertyId) {
      rules = repo.findByPropertyId(propertyId);
    } else if (meterType) {
      rules = repo.findByMeterType(meterType);
    } else if (cycle) {
      rules = repo.findByCycle(cycle);
    } else if (active === 'true') {
      rules = repo.findActive();
    } else {
      rules = repo.getAll();
    }

    res.json({ data: rules });
  } catch (error) {
    console.error('Get meter reading rules error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meter-reading-rules/:id - Get single meter reading rule
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const rule = repo.getById(req.params.id);

    if (!rule) {
      res.status(404).json({ error: 'Meter reading rule not found' });
      return;
    }

    res.json({ data: rule });
  } catch (error) {
    console.error('Get meter reading rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/meter-reading-rules - Create meter reading rule (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const {
      name, meterId, propertyId, meterType, readingTime,
      cycle, weekDay, monthDay, useLastDay, active
    } = req.body;

    if (!name || !meterType || !readingTime || !cycle) {
      res.status(400).json({ error: 'Missing required fields: name, meterType, readingTime, cycle' });
      return;
    }

    const rule = repo.create({
      name,
      meterId,
      propertyId,
      meterType,
      readingTime,
      cycle,
      weekDay,
      monthDay,
      useLastDay,
      active: active !== undefined ? active : true
    });

    res.status(201).json({ data: rule });
  } catch (error) {
    console.error('Create meter reading rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/meter-reading-rules/:id - Update meter reading rule (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const rule = repo.update(req.params.id, req.body);

    if (!rule) {
      res.status(404).json({ error: 'Meter reading rule not found' });
      return;
    }

    res.json({ data: rule });
  } catch (error) {
    console.error('Update meter reading rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/meter-reading-rules/:id/toggle - Toggle rule active status (requires auth)
router.put('/:id/toggle', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const success = repo.toggleActive(req.params.id);

    if (!success) {
      res.status(404).json({ error: 'Meter reading rule not found' });
      return;
    }

    const rule = repo.getById(req.params.id);
    res.json({ data: rule });
  } catch (error) {
    console.error('Toggle meter reading rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/meter-reading-rules/:id - Delete meter reading rule (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingRulesRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Meter reading rule not found' });
      return;
    }

    res.json({ data: { message: 'Meter reading rule deleted successfully' } });
  } catch (error) {
    console.error('Delete meter reading rule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
