// Contract templates routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { GenericRepository, RepositoryConfig } from '../database/repository';
import { ContractTemplate } from '../database/types';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Contract template repository config
const config: RepositoryConfig = {
  tableName: 'contract_templates',
  columns: ['name', 'content']
};

class ContractTemplatesRepository extends GenericRepository<ContractTemplate> {
  constructor(db: any) {
    super(db, config);
  }
}

function createContractTemplatesRepository(db: any): ContractTemplatesRepository {
  return new ContractTemplatesRepository(db);
}

// GET /api/contract-templates - Get all templates
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractTemplatesRepository(db);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const allTemplates = repo.getAll();
    const total = allTemplates.length;
    const templates = allTemplates.slice(offset, offset + limit);

    res.json({
      data: templates,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get contract templates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/contract-templates/:id - Get single template
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractTemplatesRepository(db);

    const template = repo.getById(req.params.id);

    if (!template) {
      res.status(404).json({ error: 'Contract template not found' });
      return;
    }

    res.json({ data: template });
  } catch (error) {
    console.error('Get contract template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/contract-templates - Create template (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractTemplatesRepository(db);

    const { name, content } = req.body;

    if (!name || !content) {
      res.status(400).json({ error: 'Missing required fields: name, content' });
      return;
    }

    const template = repo.create({
      name,
      content
    });

    res.status(201).json({ data: template });
  } catch (error) {
    console.error('Create contract template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/contract-templates/:id - Update template (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractTemplatesRepository(db);

    const template = repo.update(req.params.id, req.body);

    if (!template) {
      res.status(404).json({ error: 'Contract template not found' });
      return;
    }

    res.json({ data: template });
  } catch (error) {
    console.error('Update contract template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/contract-templates/:id - Delete template (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createContractTemplatesRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Contract template not found' });
      return;
    }

    res.json({ data: { message: 'Contract template deleted successfully' } });
  } catch (error) {
    console.error('Delete contract template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
