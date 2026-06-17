// System API

import client from './client';
import type { RentRecord, UtilityBill } from '../types';

// Dashboard data interface
export interface DashboardData {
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

// Get dashboard data
export const getDashboard = async (): Promise<DashboardData> => {
  const response = await client.get<DashboardData>('/api/system/dashboard');
  return response.data;
};
