// Meter readings routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createMeterReadingsRepository } from '../database/repositories/meterReadings';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/meter-readings - Get all meter readings
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const meterId = req.query.meterId as string;
    const propertyId = req.query.propertyId as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    const meterType = req.query.meterType as string;
    const readingType = req.query.readingType as string;

    let readings;
    if (meterId && startDate && endDate) {
      readings = repo.findByMeterIdAndDateRange(meterId, startDate, endDate);
    } else if (startDate && endDate) {
      readings = repo.findByDateRange(startDate, endDate);
    } else if (meterId) {
      readings = repo.findByMeterId(meterId);
    } else if (propertyId) {
      readings = repo.findByPropertyId(propertyId);
    } else if (meterType) {
      readings = repo.findByMeterType(meterType);
    } else if (readingType) {
      readings = repo.findByReadingType(readingType);
    } else {
      readings = repo.getAll();
    }

    res.json({ data: readings });
  } catch (error) {
    console.error('Get meter readings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meter-readings/:id - Get single meter reading
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const reading = repo.getById(req.params.id);

    if (!reading) {
      res.status(404).json({ error: 'Meter reading not found' });
      return;
    }

    res.json({ data: reading });
  } catch (error) {
    console.error('Get meter reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/meter-readings/meter/:meterId/latest - Get latest reading for a meter
router.get('/meter/:meterId/latest', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const reading = repo.getLatestByMeterId(req.params.meterId);

    if (!reading) {
      res.status(404).json({ error: 'No readings found for this meter' });
      return;
    }

    res.json({ data: reading });
  } catch (error) {
    console.error('Get latest meter reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/meter-readings - Create meter reading (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const {
      meterId, meterNumber, meterType, propertyId, rawValue,
      rawData, readingDate, readingType, ruleId
    } = req.body;

    if (!meterId || !meterNumber || !meterType || !propertyId || rawValue === undefined || !readingDate || !readingType) {
      res.status(400).json({ error: 'Missing required fields: meterId, meterNumber, meterType, propertyId, rawValue, readingDate, readingType' });
      return;
    }

    const reading = repo.create({
      meterId,
      meterNumber,
      meterType,
      propertyId,
      rawValue,
      rawData,
      readingDate,
      readingType,
      ruleId
    });

    res.status(201).json({ data: reading });
  } catch (error) {
    console.error('Create meter reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/meter-readings/:id - Update meter reading (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const reading = repo.update(req.params.id, req.body);

    if (!reading) {
      res.status(404).json({ error: 'Meter reading not found' });
      return;
    }

    res.json({ data: reading });
  } catch (error) {
    console.error('Update meter reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/meter-readings/:id - Delete meter reading (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createMeterReadingsRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Meter reading not found' });
      return;
    }

    res.json({ data: { message: 'Meter reading deleted successfully' } });
  } catch (error) {
    console.error('Delete meter reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
