// Landlords routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { GenericRepository, RepositoryConfig } from '../database/repository';
import { Landlord } from '../database/types';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Landlord repository config
const config: RepositoryConfig = {
  tableName: 'landlords',
  columns: ['name', 'phone', 'id_card', 'bank_name', 'bank_account']
};

class LandlordsRepository extends GenericRepository<Landlord> {
  constructor(db: any) {
    super(db, config);
  }
}

function createLandlordsRepository(db: any): LandlordsRepository {
  return new LandlordsRepository(db);
}

// GET /api/landlords - Get all landlords
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createLandlordsRepository(db);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const allLandlords = repo.getAll();
    const total = allLandlords.length;
    const landlords = allLandlords.slice(offset, offset + limit);

    res.json({
      data: landlords,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get landlords error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/landlords/:id - Get single landlord
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createLandlordsRepository(db);

    const landlord = repo.getById(req.params.id);

    if (!landlord) {
      res.status(404).json({ error: 'Landlord not found' });
      return;
    }

    res.json({ data: landlord });
  } catch (error) {
    console.error('Get landlord error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/landlords - Create landlord (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createLandlordsRepository(db);

    const { name, phone, idCard, bankName, bankAccount } = req.body;

    if (!name || !phone || !idCard) {
      res.status(400).json({ error: 'Missing required fields: name, phone, idCard' });
      return;
    }

    const landlord = repo.create({
      name,
      phone,
      idCard,
      bankName,
      bankAccount
    });

    res.status(201).json({ data: landlord });
  } catch (error) {
    console.error('Create landlord error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/landlords/:id - Update landlord (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createLandlordsRepository(db);

    const landlord = repo.update(req.params.id, req.body);

    if (!landlord) {
      res.status(404).json({ error: 'Landlord not found' });
      return;
    }

    res.json({ data: landlord });
  } catch (error) {
    console.error('Update landlord error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/landlords/:id - Delete landlord (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createLandlordsRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Landlord not found' });
      return;
    }

    res.json({ data: { message: 'Landlord deleted successfully' } });
  } catch (error) {
    console.error('Delete landlord error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
