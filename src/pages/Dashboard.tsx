import React from 'react';
import { useAppStore } from '../store/appStore';
import { 
  Building, 
  Users, 
  DollarSign, 
  AlertCircle, 
  TrendingUp 
} from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LabelList } from 'recharts';

const Dashboard: React.FC = () => {
  const { 
    properties, 
    tenants, 
    maintenanceRecords,
    rentReceipts,
    contracts
  } = useAppStore();
  
  // 年份选择状态
  const [selectedYear, setSelectedYear] = React.useState(new Date().getFullYear());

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
    const statsMap: Record<string, number> = {};
    
    // 初始化选中年份12个月的数据为0
    for (let i = 1; i <= 12; i++) {
      const monthKey = `${selectedYear}-${i.toString().padStart(2, '0')}`;
      statsMap[monthKey] = 0;
    }
    
    // 只使用房租收款通知单数据，包括已支付和未支付的总和
    rentReceipts.forEach(receipt => {
      if (receipt.month && receipt.month.startsWith(selectedYear.toString())) {
        if (!statsMap[receipt.month]) {
          statsMap[receipt.month] = 0;
        }
        statsMap[receipt.month] += receipt.totalAmount;
      }
    });
    
    // 转换为数组并排序
    return Object.keys(statsMap)
      .sort()
      .map(month => {
        const [, monthNum] = month.split('-');
        return {
          month: `${monthNum}月`,
          amount: statsMap[month]
        };
      });
  };
  
  const rentStats = generateRentStats();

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
              <YAxis />
              <Tooltip formatter={(value) => [`¥${value}`, '金额']} />
              <Bar dataKey="amount" fill="#3182ce">
                <LabelList dataKey="amount" position="top" formatter={(value) => `¥${value}`} fill="#000" fontSize={12} fontWeight="bold" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          
          {/* 年份选择器 */}
          <div className="mt-4 flex justify-center">
            <div className="flex items-center">
              <label htmlFor="year-select" className="mr-2 text-gray-600">年份：</label>
              <select
                id="year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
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
      </div>
    </div>
  );
};

export default Dashboard;
