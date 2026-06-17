// Contracts routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createContractsRepository } from '../database/repositories/contracts';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/contracts - Get all contracts
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractsRepository(db);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const allContracts = repo.getAll();
    const total = allContracts.length;
    const contracts = allContracts.slice(offset, offset + limit);

    res.json({
      data: contracts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get contracts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contracts/:id - Get single contract
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractsRepository(db);

    const contract = repo.getById(req.params.id);

    if (!contract) {
      res.status(404).json({ error: 'Contract not found' });
      return;
    }

    res.json({ data: contract });
  } catch (error) {
    console.error('Get contract error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/contracts - Create contract (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractsRepository(db);

    const {
      propertyId, tenantId, landlordId, contractNumber, templateId,
      startDate, endDate, monthlyRent, deposit, paymentCycle,
      status, terms, initialWaterMeter, initialElectricityMeter,
      facilities, billGenerationDay, billPaymentDueDay, includedUtilities,
      waterRate, electricityRate, internetAmount, sanitationAmount, propertyFeeAmount
    } = req.body;

    if (!propertyId || !tenantId || !landlordId || !contractNumber || !startDate || !endDate) {
      res.status(400).json({ error: 'Missing required fields: propertyId, tenantId, landlordId, contractNumber, startDate, endDate' });
      return;
    }

    if (!monthlyRent || !deposit || !paymentCycle) {
      res.status(400).json({ error: 'Missing required fields: monthlyRent, deposit, paymentCycle' });
      return;
    }

    const contract = repo.create({
      propertyId,
      tenantId,
      landlordId,
      contractNumber,
      templateId,
      startDate,
      endDate,
      monthlyRent,
      deposit,
      paymentCycle,
      status: status || 'active',
      terms: terms || '',
      initialWaterMeter: initialWaterMeter || 0,
      initialElectricityMeter: initialElectricityMeter || 0,
      facilities: facilities || [],
      billGenerationDay,
      billPaymentDueDay,
      includedUtilities: includedUtilities || [],
      waterRate,
      electricityRate,
      internetAmount,
      sanitationAmount,
      propertyFeeAmount
    });

    res.status(201).json({ data: contract });
  } catch (error) {
    console.error('Create contract error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/contracts/:id - Update contract (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractsRepository(db);

    const contract = repo.update(req.params.id, req.body);

    if (!contract) {
      res.status(404).json({ error: 'Contract not found' });
      return;
    }

    res.json({ data: contract });
  } catch (error) {
    console.error('Update contract error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/contracts/:id - Delete contract (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractsRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Contract not found' });
      return;
    }

    res.json({ data: { message: 'Contract deleted successfully' } });
  } catch (error) {
    console.error('Delete contract error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
