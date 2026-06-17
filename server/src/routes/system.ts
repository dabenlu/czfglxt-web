// System routes - dashboard and system info

import { Router, Response } from 'express';
import { getDatabase } from '../database';
import { createPropertiesRepository, createTenantsRepository, createRentRecordsRepository, createUtilityBillsRepository, createMaintenanceRecordsRepository, createContractsRepository } from '../database/repositories';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { RentRecord, UtilityBill } from '../database/types';

const router = Router();

// Dashboard data interface
interface DashboardData {
  propertyCount: number;
  rentedPropertyCount: number;
  vacantPropertyCount: number;
  tenantCount: number;
  pendingRentCount: number;
  pendingRentAmount: number;
  pendingMaintenanceCount: number;
  contractExpiringCount: number;
  recentRentRecords: RentRecord[];
  recentUtilityBills: UtilityBill[];
  monthlyRentData: { month: string; amount: number }[];
  monthlyUtilityData: { month: string; electricity: number; water: number }[];
  propertyTypeDistribution: { type: string; count: number }[];
  occupancyRate: number;
}

// GET /api/system/dashboard - Get dashboard statistics (requires auth)
router.get('/dashboard', authMiddleware, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const db = getDatabase();
    const propertiesRepo = createPropertiesRepository(db);
    const tenantsRepo = createTenantsRepository(db);
    const rentRecordsRepo = createRentRecordsRepository(db);
    const utilityBillsRepo = createUtilityBillsRepository(db);
    const maintenanceRecordsRepo = createMaintenanceRecordsRepository(db);
    const contractsRepo = createContractsRepository(db);

    // Property counts
    const allProperties = propertiesRepo.getAll();
    const propertyCount = allProperties.length;
    const rentedPropertyCount = allProperties.filter(p => p.status === 'rented').length;
    const vacantPropertyCount = allProperties.filter(p => p.status === 'vacant').length;
    const occupancyRate = propertyCount > 0 ? (rentedPropertyCount / propertyCount) * 100 : 0;

    // Tenant count
    const tenantCount = tenantsRepo.getAll().length;

    // Pending rent records
    const pendingRentRecords = rentRecordsRepo.getByStatus('pending');
    const paidRentRecords = rentRecordsRepo.getByStatus('paid');
    const pendingRentCount = pendingRentRecords.length;
    const pendingRentAmount = pendingRentRecords.reduce((sum, r) => sum + r.amount, 0);

    // Pending maintenance records
    const allMaintenance = maintenanceRecordsRepo.getAll();
    const pendingMaintenanceCount = allMaintenance.filter(m => m.status === 'pending').length;

    // Contract expiring in 30 days
    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const allContracts = contractsRepo.getAll();
    const contractExpiringCount = allContracts.filter(c => {
      if (c.status !== 'active') return false;
      const endDate = new Date(c.endDate);
      return endDate >= now && endDate <= thirtyDaysLater;
    }).length;

    // Recent rent records (last 10)
    const allRentRecords = rentRecordsRepo.getAll();
    const recentRentRecords = allRentRecords
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    // Recent utility bills (last 10)
    const allUtilityBills = utilityBillsRepo.getAll();
    const recentUtilityBills = allUtilityBills
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    // Monthly rent data (last 6 months)
    const monthlyRentData: { month: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toISOString().slice(0, 7);
      const monthRecords = allRentRecords.filter(r => r.month === monthStr && r.status === 'paid');
      const monthAmount = monthRecords.reduce((sum, r) => sum + r.amount, 0);
      monthlyRentData.push({ month: monthStr, amount: monthAmount });
    }

    // Monthly utility data (last 6 months)
    const monthlyUtilityData: { month: string; electricity: number; water: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toISOString().slice(0, 7);
      const monthBills = allUtilityBills.filter(b => b.period === monthStr && b.status === 'paid');
      const electricity = monthBills.reduce((sum, b) => sum + b.electricityAmount, 0);
      const water = monthBills.reduce((sum, b) => sum + b.waterAmount, 0);
      monthlyUtilityData.push({ month: monthStr, electricity, water });
    }

    // Property type distribution
    const typeCountMap = new Map<string, number>();
    for (const property of allProperties) {
      const count = typeCountMap.get(property.type) || 0;
      typeCountMap.set(property.type, count + 1);
    }
    const propertyTypeDistribution = Array.from(typeCountMap.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    const dashboardData: DashboardData = {
      propertyCount,
      rentedPropertyCount,
      vacantPropertyCount,
      tenantCount,
      pendingRentCount,
      pendingRentAmount,
      pendingMaintenanceCount,
      contractExpiringCount,
      recentRentRecords,
      recentUtilityBills,
      monthlyRentData,
      monthlyUtilityData,
      propertyTypeDistribution,
      occupancyRate
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
});

export default router;
