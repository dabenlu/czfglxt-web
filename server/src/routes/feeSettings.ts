// Fee settings routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createFeeSettingsRepository } from '../database/repositories/feeSettings';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/fee-settings - Get all fee settings
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const propertyId = req.query.propertyId as string;
    const effectiveDate = req.query.effectiveDate as string;

    let settings;
    if (propertyId) {
      const history = req.query.history === 'true';
      if (history) {
        settings = repo.getHistoryByPropertyId(propertyId);
      } else {
        const setting = repo.findByPropertyId(propertyId);
        settings = setting ? [setting] : [];
      }
    } else if (effectiveDate) {
      settings = repo.findByEffectiveDate(effectiveDate);
    } else {
      settings = repo.getAll();
    }

    res.json({ data: settings });
  } catch (error) {
    console.error('Get fee settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/fee-settings/:id - Get single fee setting
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const setting = repo.getById(req.params.id);

    if (!setting) {
      res.status(404).json({ error: 'Fee setting not found' });
      return;
    }

    res.json({ data: setting });
  } catch (error) {
    console.error('Get fee setting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/fee-settings/property/:propertyId/latest - Get latest fee setting for a property
router.get('/property/:propertyId/latest', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const setting = repo.getLatestByPropertyId(req.params.propertyId);

    if (!setting) {
      res.status(404).json({ error: 'No fee settings found for this property' });
      return;
    }

    res.json({ data: setting });
  } catch (error) {
    console.error('Get latest fee setting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/fee-settings - Create fee setting (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const {
      propertyId, waterRate, electricityRate, internetAmount,
      sanitationAmount, propertyFeeAmount, effectiveDate
    } = req.body;

    if (!propertyId || waterRate === undefined || electricityRate === undefined || !effectiveDate) {
      res.status(400).json({ error: 'Missing required fields: propertyId, waterRate, electricityRate, effectiveDate' });
      return;
    }

    const existingSetting = repo.findByPropertyId(propertyId);
    if (existingSetting) {
      res.status(400).json({ error: 'Fee setting already exists for this property. Use PUT to update.' });
      return;
    }

    const setting = repo.create({
      propertyId,
      waterRate,
      electricityRate,
      internetAmount: internetAmount || 0,
      sanitationAmount: sanitationAmount || 0,
      propertyFeeAmount: propertyFeeAmount || 0,
      effectiveDate
    });

    res.status(201).json({ data: setting });
  } catch (error) {
    console.error('Create fee setting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/fee-settings/:id - Update fee setting (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const setting = repo.update(req.params.id, req.body);

    if (!setting) {
      res.status(404).json({ error: 'Fee setting not found' });
      return;
    }

    res.json({ data: setting });
  } catch (error) {
    console.error('Update fee setting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/fee-settings/:id - Delete fee setting (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createFeeSettingsRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Fee setting not found' });
      return;
    }

    res.json({ data: { message: 'Fee setting deleted successfully' } });
  } catch (error) {
    console.error('Delete fee setting error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
