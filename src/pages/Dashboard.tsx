import React from 'react';
import { useAppStore } from '../store/appStore';
import { 
  Building, 
  Users, 
  DollarSign, 
  AlertCircle, 
  TrendingUp 
} from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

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

const Dashboard: React.FC = () => {
  const { 
    properties, 
    tenants, 
    maintenanceRecords,
    rentReceipts,
    contracts,
    utilityBills
  } = useAppStore();
  
  // 年份选择状态
  const [selectedRentYear, setSelectedRentYear] = React.useState(new Date().getFullYear());
  const [selectedUtilityYear, setSelectedUtilityYear] = React.useState(new Date().getFullYear());

  // 计算关键指标
  const totalProperties = properties.length;
  const totalTenants = tenants.length;
  const occupiedProperties = properties.filter(p => p.status === '已出租').length;
  const vacantProperties = properties.filter(p => p.status === '空闲').length;
  
  // 待收租金：只使用房租收款通知单的未支付数据
  const pendingRent = rentReceipts.filter(r => r.status === '未支付').reduce((sum, r) => sum + r.totalAmount, 0);
  
  const pendingMaintenance = maintenanceRecords.filter(m => m.status === '待处理').length;

  // 生成租金统计数据
  const generateRentStats = () => {
    const statsMap: Record<string, { rent: number; water: number; electricity: number; internet: number; sanitation: number; propertyFee: number; total: number }> = {};
    
    // 初始化选中年份12个月的数据为0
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
    
    // 只使用房租收款通知单数据，包括已支付和未支付的总和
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
    
    // 转换为数组并排序，同时计算总金额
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
  };
  
  const rentStats = generateRentStats();
  const maxRentTotal = Math.max(...rentStats.map(d => d.total));
  const getYAxisMax = (max: number) => {
    if (max <= 0) return 100;
    
    // 计算合适的刻度间隔，确保是整数且与数据范围匹配
    let interval = 100;
    if (max > 10000) interval = 2000;
    else if (max > 5000) interval = 1000;
    else if (max > 2000) interval = 500;
    else if (max > 1000) interval = 250;
    else if (max > 500) interval = 100;
    else if (max > 100) interval = 50;
    
    // 计算顶部最大值，确保大于实际最大值且是间隔的整数倍
    const topValue = Math.ceil(max / interval) * interval;
    return topValue;
  };

  // 生成水电趋势数据
  const generateUtilityStats = () => {
    const statsMap: Record<string, { water: number; electricity: number; total: number }> = {};
    
    // 初始化选中年份12个月的数据为0
    for (let i = 1; i <= 12; i++) {
      const monthKey = `${selectedUtilityYear}-${i.toString().padStart(2, '0')}`;
      statsMap[monthKey] = {
        water: 0,
        electricity: 0,
        total: 0
      };
    }
    
    // 使用水电账单数据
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
    
    // 转换为数组并排序，同时计算总金额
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
  };
  
  const utilityStats = generateUtilityStats();
  const maxUtilityTotal = Math.max(...utilityStats.map(d => d.total));

  // 生成待办事项
  const generateTodoItems = () => {
    const items: { id: string; title: string; status: string }[] = [];
    
    // 待收租金提醒
    rentReceipts.filter(r => r.status === '未支付').forEach(receipt => {
      const tenant = tenants.find(t => t.id === receipt.tenantId);
      items.push({
        id: `receipt-${receipt.id}`,
        title: `收取${receipt.month}租金 - ${tenant?.name || receipt.propertyNumber}`,
        status: '未完成'
      });
    });
    
    // 待处理维修提醒
    maintenanceRecords.filter(m => m.status === '待处理').forEach(record => {
      items.push({
        id: `maintenance-${record.id}`,
        title: record.description,
        status: '未完成'
      });
    });
    
    // 合同到期提醒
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
    
    // 如果没有待办事项，显示默认项
    if (items.length === 0) {
      items.push(
        { id: '1', title: '暂无待办事项', status: '已完成' }
      );
    }
    
    return items;
  };
  
  const todoItems = generateTodoItems();

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">仪表盘</h1>
        <p className="text-gray-600">系统概览</p>
      </div>

      {/* 概览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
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

      {/* 图表和待办事项 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 租金统计图表 */}
        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">租金收入趋势</h3>
            <TrendingUp size={20} className="text-blue-600" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={rentStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[0, getYAxisMax(maxRentTotal)]} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="rent" name="房租" stackId="a" fill="#3182ce" />
              <Bar dataKey="water" name="水费" stackId="a" fill="#4299e1" />
              <Bar dataKey="electricity" name="电费" stackId="a" fill="#38a169" />
              <Bar dataKey="internet" name="上网费" stackId="a" fill="#805ad5" />
              <Bar dataKey="sanitation" name="卫生费" stackId="a" fill="#dd6b20" />
              <Bar dataKey="propertyFee" name="物业费" stackId="a" fill="#e53e3e" />
            </BarChart>
          </ResponsiveContainer>
          
          {/* 年份选择器 */}
            <div className="mt-4 flex justify-center">
              <div className="flex items-center">
                <label htmlFor="year-select" className="mr-2 text-gray-600">年份：</label>
                <select
                  id="year-select"
                  value={selectedRentYear}
                  onChange={(e) => setSelectedRentYear(Number(e.target.value))}
                  className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {/* 提取所有房租收款通知单中的年份 */}
                  {Array.from(new Set(
                    rentReceipts
                      .filter(receipt => receipt.month)
                      .map(receipt => parseInt(receipt.month.split('-')[0]))
                      .concat(new Date().getFullYear()) // 确保包含当前年份
                  )).sort((a, b) => b - a).map(year => (
                    <option key={year} value={year}>{year}年</option>
                  ))}
                </select>
              </div>
            </div>
        </div>

        {/* 待办事项 */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">待办事项</h3>
          <div className="space-y-3">
            {todoItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 border rounded-md">
                <span className="flex items-center">
                  <input type="checkbox" className="mr-3" />
                  {item.title}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${item.status === '已完成' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 水电趋势图表和合同到期提醒 */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 水电趋势图表 */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">水电趋势</h3>
                <TrendingUp size={20} className="text-blue-600" />
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={utilityStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, getYAxisMax(maxUtilityTotal)]} allowDecimals={false} />
                  <Tooltip content={<UtilityTooltip />} />
                  <Bar dataKey="water" name="水费" stackId="a" fill="#4299e1" />
                  <Bar dataKey="electricity" name="电费" stackId="a" fill="#38a169" />
                </BarChart>
              </ResponsiveContainer>
              
              {/* 年份选择器 */}
              <div className="mt-4 flex justify-center">
                <div className="flex items-center">
                  <label htmlFor="utility-year-select" className="mr-2 text-gray-600">年份：</label>
                  <select
                    id="utility-year-select"
                    value={selectedUtilityYear}
                    onChange={(e) => setSelectedUtilityYear(Number(e.target.value))}
                    className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {/* 提取所有水电账单中的年份 */}
                    {Array.from(new Set(
                      utilityBills
                        .filter(bill => bill.startDate)
                        .map(bill => new Date(bill.startDate).getFullYear())
                        .concat(new Date().getFullYear()) // 确保包含当前年份
                    )).sort((a, b) => b - a).map(year => (
                      <option key={year} value={year}>{year}年</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            {/* 合同到期提醒 */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">合同到期提醒</h3>
              <div className="space-y-3">
                {contracts
                  .filter(c => c.status === '有效')
                  .map(contract => {
                    const endDate = new Date(contract.endDate);
                    const now = new Date();
                    const timeDiff = endDate.getTime() - now.getTime();
                    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    if (daysDiff <= 30 && daysDiff > 0) {
                      const tenant = tenants.find(t => t.id === contract.tenantId);
                      const property = properties.find(p => p.id === contract.propertyId);
                      return (
                        <div key={contract.id} className="flex items-center justify-between p-3 border rounded-md">
                          <span className="flex items-center">
                            <input type="checkbox" className="mr-3" />
                            {tenant?.name || '租户'} - {property?.name || '房源'}
                          </span>
                          <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800">
                            剩余{daysDiff}天
                          </span>
                        </div>
                      );
                    }
                    return null;
                  })
                  .filter(Boolean) || (
                    <div className="flex items-center justify-between p-3 border rounded-md">
                      <span className="flex items-center">
                        <input type="checkbox" className="mr-3" />
                        暂无合同到期提醒
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                        已完成
                      </span>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
