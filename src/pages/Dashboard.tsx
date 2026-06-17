import React, { useState, useEffect, Suspense, useCallback, useMemo } from 'react';
import { useAppStore } from '../store/appStore';
import { 
  Building, 
  Users, 
  DollarSign, 
  AlertCircle, 
  TrendingUp 
} from 'lucide-react';
import { CardSkeleton, ChartSkeleton, TodoSkeleton, CircularProgressSkeleton } from '../components/Skeleton';

// 懒加载图表组件
const BarChart = React.lazy(() => import('recharts').then(mod => ({ default: mod.BarChart })));
const Bar = React.lazy(() => import('recharts').then(mod => ({ default: mod.Bar })));
const XAxis = React.lazy(() => import('recharts').then(mod => ({ default: mod.XAxis })));
const YAxis = React.lazy(() => import('recharts').then(mod => ({ default: mod.YAxis })));
const CartesianGrid = React.lazy(() => import('recharts').then(mod => ({ default: mod.CartesianGrid })));
const Tooltip = React.lazy(() => import('recharts').then(mod => ({ default: mod.Tooltip })));
const ResponsiveContainer = React.lazy(() => import('recharts').then(mod => ({ default: mod.ResponsiveContainer })));

interface TooltipEntry {
  dataKey: string;
  value: number;
  name: string;
  color: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    const nonTotalPayload = payload.filter((entry) => entry.dataKey !== 'total');
    return (
      <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
        <p className="text-sm font-semibold mb-2">{label}</p>
        {nonTotalPayload
          .filter((entry) => entry.value > 0)
          .map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ¥{entry.value}
            </p>
          ))}
        {nonTotalPayload.length > 0 && (
          <p className="text-sm font-bold text-red-600 mt-2">
            总计: ¥{nonTotalPayload.reduce((sum, entry) => sum + entry.value, 0)}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const UtilityTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    const nonTotalPayload = payload.filter((entry) => entry.dataKey !== 'total');
    return (
      <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
        <p className="text-sm font-semibold mb-2">{label}</p>
        {nonTotalPayload
          .filter((entry) => entry.value > 0)
          .map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: ¥{entry.value}
            </p>
          ))}
        {nonTotalPayload.length > 0 && (
          <p className="text-sm font-bold text-red-600 mt-2">
            总计: ¥{nonTotalPayload.reduce((sum, entry) => sum + entry.value, 0)}
          </p>
        )}
      </div>
    );
  }
  return null;
};

// Performance metrics cards with responsive grid
const MetricsCards = React.memo(({ 
  totalProperties, 
  totalTenants, 
  occupiedProperties, 
  vacantProperties, 
  pendingRent, 
  pendingMaintenance 
}: {
  totalProperties: number;
  totalTenants: number;
  occupiedProperties: number;
  vacantProperties: number;
  pendingRent: number;
  pendingMaintenance: number;
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">房源总数</p>
          <h3 className="text-2xl font-bold text-gray-800">{totalProperties}</h3>
        </div>
        <div className="p-3 bg-blue-100 rounded-full">
          <Building size={24} className="text-blue-600" />
        </div>
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-sm">
          <span>已出租: {occupiedProperties}</span>
          <span>空闲: {vacantProperties}</span>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">租户总数</p>
          <h3 className="text-2xl font-bold text-gray-800">{totalTenants}</h3>
        </div>
        <div className="p-3 bg-green-100 rounded-full">
          <Users size={24} className="text-green-600" />
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">待收租金</p>
          <h3 className="text-2xl font-bold text-gray-800">¥{pendingRent}</h3>
        </div>
        <div className="p-3 bg-yellow-100 rounded-full">
          <DollarSign size={24} className="text-yellow-600" />
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">待处理维修</p>
          <h3 className="text-2xl font-bold text-gray-800">{pendingMaintenance}</h3>
        </div>
        <div className="p-3 bg-red-100 rounded-full">
          <AlertCircle size={24} className="text-red-600" />
        </div>
      </div>
    </div>
  </div>
));

// 租金图表组件
const RentChart = React.memo(({ 
  rentStats, 
  selectedRentYear, 
  maxRentTotal, 
  setSelectedRentYear
}: {
  rentStats: Array<{
    month: string;
    rent: number;
    water: number;
    electricity: number;
    internet: number;
    sanitation: number;
    propertyFee: number;
    total: number;
  }>;
  selectedRentYear: number;
  maxRentTotal: number;
  setSelectedRentYear: (year: number) => void;
}) => {
  const getYAxisMax = useCallback((max: number) => {
    if (max <= 0) return 100;
    
    let interval = 100;
    if (max > 10000) interval = 2000;
    else if (max > 5000) interval = 1000;
    else if (max > 2000) interval = 500;
    else if (max > 1000) interval = 250;
    else if (max > 500) interval = 100;
    
    const topValue = Math.ceil(max / interval) * interval;
    return topValue;
  }, []);

  const availableYears = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
        <h3 className="text-lg font-semibold text-gray-800">租金收入趋势</h3>
        <TrendingUp size={20} className="text-blue-600 hidden sm:block" />
      </div>
      <Suspense fallback={<div className="h-64 bg-gray-50 rounded animate-pulse" />}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={rentStats}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, getYAxisMax(maxRentTotal)]} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="rent" name="房租" stackId="a" fill="#3182ce" />
            <Bar dataKey="water" name="水费" stackId="a" fill="#38a169" />
            <Bar dataKey="electricity" name="电费" stackId="a" fill="#ecc94b" />
            <Bar dataKey="internet" name="上网费" stackId="a" fill="#805ad5" />
            <Bar dataKey="sanitation" name="卫生费" stackId="a" fill="#dd6b20" />
            <Bar dataKey="propertyFee" name="物业费" stackId="a" fill="#667eea" />
          </BarChart>
        </ResponsiveContainer>
      </Suspense>
      
      {/* Responsive year selector */}
      <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-2">
        <label htmlFor="year-select" className="text-gray-600">年份：</label>
        <select
          id="year-select"
          value={selectedRentYear}
          onChange={(e) => setSelectedRentYear(Number(e.target.value))}
          className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
        >
            {availableYears.map((year: number) => (
              <option key={year} value={year}>{year}年</option>
            ))}
          </select>
      </div>
    </div>
  );
});

// Todo list component with responsive layout
const TodoList = React.memo(({ todoItems }: {
  todoItems: Array<{
    id: string;
    title: string;
    status: string;
  }>;
}) => (
  <div className="bg-white p-4 md:p-6 rounded-lg shadow-md">
    <h3 className="text-lg font-semibold text-gray-800 mb-4">待办事项</h3>
    <div className="space-y-3">
      {todoItems.map((item) => (
        <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border rounded-md gap-2">
          <span className="flex items-center">
            <input type="checkbox" className="mr-3 h-5 w-5 touch-manipulation" />
            <span className="text-sm">{item.title}</span>
          </span>
          <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${item.status === '已完成' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {item.status}
          </span>
        </div>
      ))}
    </div>
  </div>
));

// 水电图表组件
const UtilityChart = React.memo(({ 
  utilityStats, 
  selectedUtilityYear, 
  maxUtilityTotal, 
  setSelectedUtilityYear
}: {
  utilityStats: Array<{
    month: string;
    water: number;
    electricity: number;
    total: number;
  }>;
  selectedUtilityYear: number;
  maxUtilityTotal: number;
  setSelectedUtilityYear: (year: number) => void;
}) => {
  const getYAxisMax = useCallback((max: number) => {
    if (max <= 0) return 100;
    
    let interval = 100;
    if (max > 10000) interval = 2000;
    else if (max > 5000) interval = 1000;
    else if (max > 2000) interval = 500;
    else if (max > 1000) interval = 250;
    else if (max > 500) interval = 100;
    
    const topValue = Math.ceil(max / interval) * interval;
    return topValue;
  }, []);

  const availableYears = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
        <h3 className="text-lg font-semibold text-gray-800">水电趋势</h3>
        <TrendingUp size={20} className="text-blue-600 hidden sm:block" />
      </div>
      <Suspense fallback={<div className="h-64 bg-gray-50 rounded animate-pulse" />}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={utilityStats}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[0, getYAxisMax(maxUtilityTotal)]} allowDecimals={false} />
            <Tooltip content={<UtilityTooltip />} />
            <Bar dataKey="water" name="水费" stackId="a" fill="#38a169" />
            <Bar dataKey="electricity" name="电费" stackId="a" fill="#ecc94b" />
          </BarChart>
        </ResponsiveContainer>
      </Suspense>
      
      {/* Responsive year selector */}
      <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-2">
        <label htmlFor="utility-year-select" className="text-gray-600">年份：</label>
        <select
          id="utility-year-select"
          value={selectedUtilityYear}
          onChange={(e) => setSelectedUtilityYear(Number(e.target.value))}
          className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
        >
            {availableYears.map((year: number) => (
              <option key={year} value={year}>{year}年</option>
            ))}
          </select>
      </div>
    </div>
  );
});

// 入住率组件
const OccupancyRate = React.memo(({ occupiedProperties, totalProperties, vacantProperties }: {
  occupiedProperties: number;
  totalProperties: number;
  vacantProperties: number;
}) => {
  const percentage = totalProperties > 0 ? Math.round((occupiedProperties / totalProperties) * 100) : 0;
  
  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">入住率</h3>
      <div className="flex flex-col items-center justify-center min-h-[256px]">
        <div className="relative w-32 sm:w-40 h-32 sm:h-40 mb-4">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="10"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#38a169"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 2.83}`}
              strokeDashoffset="0"
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl sm:text-4xl font-bold text-gray-800">
              {percentage}%
            </span>
            <span className="text-xs sm:text-sm text-gray-500">当前入住率</span>
          </div>
        </div>
        <div className="w-full space-y-2 max-w-xs">
          <div className="flex justify-between text-sm">
            <span>总房源</span>
            <span className="font-semibold">{totalProperties}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>已出租房源</span>
            <span className="font-semibold">{occupiedProperties}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>空闲房源</span>
            <span className="font-semibold">{vacantProperties}</span>
          </div>
        </div>
      </div>
    </div>
  );
});

const Dashboard: React.FC = () => {
  const { 
    properties, 
    tenants, 
    maintenanceRecords,
    rentReceipts,
    contracts,
    utilityBills
  } = useAppStore();
  
  const [selectedRentYear, setSelectedRentYear] = useState(new Date().getFullYear());
  const [selectedUtilityYear, setSelectedUtilityYear] = useState(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState(true);

  // 模拟数据加载
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 计算关键指标
  const { totalProperties, totalTenants, occupiedProperties, vacantProperties, pendingRent, pendingMaintenance } = useMemo(() => {
    return {
      totalProperties: properties.length,
      totalTenants: tenants.length,
      occupiedProperties: properties.filter(p => p.status === '已出租').length,
      vacantProperties: properties.filter(p => p.status === '空闲').length,
      pendingRent: rentReceipts.filter(r => r.status === '未支付').reduce((sum, r) => sum + r.totalAmount, 0),
      pendingMaintenance: maintenanceRecords.filter(m => m.status === '待处理').length
    };
  }, [properties, tenants, maintenanceRecords, rentReceipts]);

  // 生成租金统计数据
  const rentStats = useMemo(() => {
    const statsMap: Record<string, { rent: number; water: number; electricity: number; internet: number; sanitation: number; propertyFee: number; total: number }> = {};
    
    for (let i = 1; i <= 12; i++) {
      const monthKey = `${selectedRentYear}-${i.toString().padStart(2, '0')}`;
      statsMap[monthKey] = {
        rent: 0,
        water: 0,
        electricity: 0,
        internet: 0,
        sanitation: 0,
        propertyFee: 0,
        total: 0
      };
    }
    
    rentReceipts.forEach(receipt => {
      if (receipt.month && receipt.month.startsWith(selectedRentYear.toString())) {
        if (!statsMap[receipt.month]) {
          statsMap[receipt.month] = {
            rent: 0,
            water: 0,
            electricity: 0,
            internet: 0,
            sanitation: 0,
            propertyFee: 0,
            total: 0
          };
        }
        statsMap[receipt.month].rent += receipt.rentAmount || 0;
        statsMap[receipt.month].water += receipt.waterAmount || 0;
        statsMap[receipt.month].electricity += receipt.electricityAmount || 0;
        statsMap[receipt.month].internet += receipt.internetAmount || 0;
        statsMap[receipt.month].sanitation += receipt.sanitationAmount || 0;
        statsMap[receipt.month].propertyFee += receipt.propertyFeeAmount || 0;
      }
    });
    
    return Object.keys(statsMap)
      .sort()
      .map(month => {
        const [, monthNum] = month.split('-');
        const data = statsMap[month];
        const total = data.rent + data.water + data.electricity + data.internet + data.sanitation + data.propertyFee;
        const { ...restData } = data;
        return {
          month: `${monthNum}月`,
          ...restData,
          total
        };
      });
  }, [selectedRentYear, rentReceipts]);
  
  const maxRentTotal = useMemo(() => {
    return Math.max(...rentStats.map(d => d.total));
  }, [rentStats]);

  // 生成水电趋势数据
  const utilityStats = useMemo(() => {
    const statsMap: Record<string, { water: number; electricity: number; total: number }> = {};
    
    for (let i = 1; i <= 12; i++) {
      const monthKey = `${selectedUtilityYear}-${i.toString().padStart(2, '0')}`;
      statsMap[monthKey] = {
        water: 0,
        electricity: 0,
        total: 0
      };
    }
    
    utilityBills.forEach(bill => {
      if (bill.startDate) {
        const billYear = new Date(bill.startDate).getFullYear();
        if (billYear === selectedUtilityYear) {
          const month = new Date(bill.startDate).getMonth() + 1;
          const monthKey = `${selectedUtilityYear}-${month.toString().padStart(2, '0')}`;
          
          if (!statsMap[monthKey]) {
            statsMap[monthKey] = {
              water: 0,
              electricity: 0,
              total: 0
            };
          }
          
          statsMap[monthKey].water += bill.waterAmount || 0;
          statsMap[monthKey].electricity += bill.electricityAmount || 0;
        }
      }
    });
    
    return Object.keys(statsMap)
      .sort()
      .map(month => {
        const [, monthNum] = month.split('-');
        const data = statsMap[month];
        const total = data.water + data.electricity;
        const { ...restData } = data;
        return {
          month: `${monthNum}月`,
          ...restData,
          total
        };
      });
  }, [selectedUtilityYear, utilityBills]);
  
  const maxUtilityTotal = useMemo(() => {
    return Math.max(...utilityStats.map(d => d.total));
  }, [utilityStats]);

  // 生成待办事项
  const todoItems = useMemo(() => {
    const items: { id: string; title: string; status: string }[] = [];
    
    rentReceipts.filter(r => r.status === '未支付').forEach(receipt => {
      const tenant = tenants.find(t => t.id === receipt.tenantId);
      items.push({
        id: `receipt-${receipt.id}`,
        title: `收取${receipt.month}租金 - ${tenant?.name || receipt.propertyNumber}`,
        status: '未完成'
      });
    });
    
    maintenanceRecords.filter(m => m.status === '待处理').forEach(record => {
      items.push({
        id: `maintenance-${record.id}`,
        title: record.description,
        status: '未完成'
      });
    });
    
    const now = new Date();
    contracts.filter(c => c.status === '有效').forEach(contract => {
      const endDate = new Date(contract.endDate);
      const timeDiff = endDate.getTime() - now.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (daysDiff <= 30 && daysDiff > 0) {
        const tenant = tenants.find(t => t.id === contract.tenantId);
        const property = properties.find(p => p.id === contract.propertyId);
        items.push({
          id: `contract-${contract.id}`,
          title: `合同即将到期 - ${tenant?.name || '租户'} - ${property?.name || '房源'} (剩余${daysDiff}天)`,
          status: '未完成'
        });
      }
    });
    
    if (items.length === 0) {
      items.push(
        { id: '1', title: '暂无待办事项', status: '已完成' }
      );
    }
    
    return items;
  }, [rentReceipts, tenants, maintenanceRecords, contracts, properties]);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="mb-6">
          <div className="bg-gray-200 animate-pulse h-8 w-32 rounded mb-2" />
          <div className="bg-gray-200 animate-pulse h-4 w-24 rounded" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {[1, 2, 3, 4].map(i => (
            <CardSkeleton key={i} />
          ))}
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
          <ChartSkeleton />
          <TodoSkeleton />
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <ChartSkeleton />
          <CircularProgressSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">仪表盘</h1>
        <p className="text-gray-600">系统概览</p>
      </div>

      <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6"><CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton /></div>}>
        <MetricsCards 
          totalProperties={totalProperties}
          totalTenants={totalTenants}
          occupiedProperties={occupiedProperties}
          vacantProperties={vacantProperties}
          pendingRent={pendingRent}
          pendingMaintenance={pendingMaintenance}
        />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
        <Suspense fallback={<ChartSkeleton />}>
          <RentChart 
            rentStats={rentStats}
            selectedRentYear={selectedRentYear}
            maxRentTotal={maxRentTotal}
            setSelectedRentYear={setSelectedRentYear}
          />
        </Suspense>
        <Suspense fallback={<TodoSkeleton />}>
          <TodoList todoItems={todoItems} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <Suspense fallback={<ChartSkeleton />}>
          <UtilityChart 
            utilityStats={utilityStats}
            selectedUtilityYear={selectedUtilityYear}
            maxUtilityTotal={maxUtilityTotal}
            setSelectedUtilityYear={setSelectedUtilityYear}
          />
        </Suspense>
        <Suspense fallback={<CircularProgressSkeleton />}>
          <OccupancyRate 
            occupiedProperties={occupiedProperties}
            totalProperties={totalProperties}
            vacantProperties={vacantProperties}
          />
        </Suspense>
      </div>
    </div>
  );
};

export default Dashboard;
