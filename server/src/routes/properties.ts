// Properties routes

import { Router, Request, Response } from 'express';
import { getDatabase } from '../database';
import { createPropertiesRepository } from '../database/repositories/properties';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/properties - Get all properties with pagination
router.get('/', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const allProperties = repo.getAll();
    const total = allProperties.length;
    const properties = allProperties.slice(offset, offset + limit);

    res.json({
      data: properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/properties/stats - Get property statistics
router.get('/stats', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const allProperties = repo.getAll();

    const stats = {
      total: allProperties.length,
      byStatus: {
        occupied: allProperties.filter(p => p.status === 'occupied').length,
        vacant: allProperties.filter(p => p.status === 'vacant').length,
        maintenance: allProperties.filter(p => p.status === 'maintenance').length
      },
      byType: {
        apartment: allProperties.filter(p => p.type === 'apartment').length,
        house: allProperties.filter(p => p.type === 'house').length,
        commercial: allProperties.filter(p => p.type === 'commercial').length
      }
    };

    res.json({ data: stats });
  } catch (error) {
    console.error('Get property stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/properties/:id - Get single property
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const property = repo.getById(req.params.id);

    if (!property) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }

    res.json({ data: property });
  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/properties - Create property (requires auth)
router.post('/', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const { name, address, type, area, layout, status, facilities } = req.body;

    if (!name || !address || !type || !area || !layout) {
      res.status(400).json({ error: 'Missing required fields: name, address, type, area, layout' });
      return;
    }

    const property = repo.create({
      name,
      address,
      type,
      area,
      layout,
      status: status || 'vacant',
      facilities: facilities || []
    });

    res.status(201).json({ data: property });
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/properties/:id - Update property (requires auth)
router.put('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const property = repo.update(req.params.id, req.body);

    if (!property) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }

    res.json({ data: property });
  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/properties/:id - Delete property (requires auth)
router.delete('/:id', authMiddleware, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const db = getDatabase();
    const repo = createPropertiesRepository(db);

    const deleted = repo.delete(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: 'Property not found' });
      return;
    }

    res.json({ data: { message: 'Property deleted successfully' } });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
