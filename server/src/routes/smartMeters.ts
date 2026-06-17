// Smart meters routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createSmartMetersRepository } from '../database/repositories/smartMeters';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/smart-meters - Get all smart meters
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createSmartMetersRepository(db);

    const propertyId = req.query.propertyId as string;
    const status = req.query.status as string;
    const meterType = req.query.meterType as string;

    let meters;
    if (propertyId) {
      meters = repo.findByPropertyId(propertyId);
    } else if (status) {
      meters = repo.getByStatus(status);
    } else if (meterType) {
      meters = repo.getByType(meterType);
    } else {
      meters = repo.getAll();
    }

    res.json({ data: meters });
  } catch (error) {
    console.error('Get smart meters error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/smart-meters/:id - Get single smart meter
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createSmartMetersRepository(db);

    const meter = repo.getById(req.params.id);

    if (!meter) {
      res.status(404).json({ error: 'Smart meter not found' });
      return;
    }

    res.json({ data: meter });
  } catch (error) {
    console.error('Get smart meter error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/smart-meters - Create smart meter (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createSmartMetersRepository(db);

    const {
      meterNumber, meterType, propertyId, protocol, port,
      baudRate, slaveId, ipAddress, deviceAddress, status
    } = req.body;

    if (!meterNumber || !meterType || !propertyId || !protocol) {
      res.status(400).json({ error: 'Missing required fields: meterNumber, meterType, propertyId, protocol' });
      return;
    }

    const existingMeter = repo.findByMeterNumber(meterNumber);
    if (existingMeter) {
      res.status(400).json({ error: 'Meter number already exists' });
      return;
    }

    const meter = repo.create({
      meterNumber,
      meterType,
      propertyId,
      protocol,
      port,
      baudRate,
      slaveId,
      ipAddress,
      deviceAddress,
      status: status || 'offline'
    });

    res.status(201).json({ data: meter });
  } catch (error) {
    console.error('Create smart meter error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/smart-meters/:id - Update smart meter (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createSmartMetersRepository(db);

    const meter = repo.update(req.params.id, req.body);

    if (!meter) {
      res.status(404).json({ error: 'Smart meter not found' });
      return;
    }

    res.json({ data: meter });
  } catch (error) {
    console.error('Update smart meter error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/smart-meters/:id - Delete smart meter (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createSmartMetersRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Smart meter not found' });
      return;
    }

    res.json({ data: { message: 'Smart meter deleted successfully' } });
  } catch (error) {
    console.error('Delete smart meter error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
