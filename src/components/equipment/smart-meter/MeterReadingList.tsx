import React, { useState } from 'react';
import { Trash2, Search, Download } from 'lucide-react';
import { MeterReading, Property } from '../../../types';

interface MeterReadingListProps {
  meterReadings: MeterReading[];
  properties: Property[];
  isAdmin: () => boolean;
  onDelete: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', id: string) => void;
}

const MeterReadingList: React.FC<MeterReadingListProps> = ({
  meterReadings,
  properties,
  isAdmin,
  onDelete
}) => {
  const [filter, setFilter] = useState({
    propertyId: '',
    meterType: '',
    readingType: '',
    startDate: '',
    endDate: ''
  });
  const [filteredReadings, setFilteredReadings] = useState<MeterReading[]>(() => {
    return [...meterReadings].sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
  });

  const formatReadingDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const handleSearch = () => {
    const filtered = meterReadings.filter(reading => {
      if (filter.propertyId && reading.propertyId !== filter.propertyId) return false;
      if (filter.meterType && reading.meterType !== filter.meterType) return false;
      if (filter.readingType && reading.readingType !== filter.readingType) return false;
      if (filter.startDate && new Date(reading.readingDate) < new Date(filter.startDate)) return false;
      if (filter.endDate && new Date(reading.readingDate) > new Date(filter.endDate)) return false;
      return true;
    }).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
    setFilteredReadings(filtered);
  };

  const handleExport = () => {
    const headers = ['表编号', '类型', '房号', '抄表值', '原始值', '原始数据', '抄表日期', '抄表类型'];
    const csvContent = [
      headers.join(','),
      ...filteredReadings.map(reading => {
        const property = properties.find(p => p.id === reading.propertyId);
        return [
          reading.meterNumber,
          reading.meterType === 'water' ? '水表' : '电表',
          property?.name || '未绑定',
          reading.readingValue,
          reading.rawValue || '',
          reading.rawData || '',
          formatReadingDate(reading.readingDate),
          reading.readingType === 'auto' ? '自动' : reading.readingType === 'remote' ? '远程' : '人工'
        ].join(',');
      })
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `抄表记录-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* 筛选表单 */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-property" className="block text-sm font-medium text-gray-700 mb-1">
              房号
            </label>
            <select
              id="filter-property"
              name="propertyId"
              value={filter.propertyId}
              onChange={(e) => setFilter(prev => ({ ...prev, propertyId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-meter-type" className="block text-sm font-medium text-gray-700 mb-1">
              表类型
            </label>
            <select
              id="filter-meter-type"
              name="meterType"
              value={filter.meterType}
              onChange={(e) => setFilter(prev => ({ ...prev, meterType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部</option>
              <option value="water">水表</option>
              <option value="electricity">电表</option>
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-reading-type" className="block text-sm font-medium text-gray-700 mb-1">
              抄表类型
            </label>
            <select
              id="filter-reading-type"
              name="readingType"
              value={filter.readingType}
              onChange={(e) => setFilter(prev => ({ ...prev, readingType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部</option>
              <option value="auto">自动</option>
              <option value="manual">人工</option>
              <option value="remote">远程</option>
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-start-date" className="block text-sm font-medium text-gray-700 mb-1">
              开始日期
            </label>
            <input
              type="date"
              id="filter-start-date"
              name="startDate"
              value={filter.startDate}
              onChange={(e) => setFilter(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-end-date" className="block text-sm font-medium text-gray-700 mb-1">
              结束日期
            </label>
            <input
              type="date"
              id="filter-end-date"
              name="endDate"
              value={filter.endDate}
              onChange={(e) => setFilter(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 transition-colors"
            >
              <Search size={18} className="mr-2" />
              查询
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-green-600 text-white rounded-md flex items-center hover:bg-green-700 transition-colors"
            >
              <Download size={18} className="mr-2" />
              导出
            </button>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                表编号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                类型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                抄表值
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                原始值
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                原始数据
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                抄表日期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                抄表类型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredReadings.map((reading) => {
              const property = properties.find(p => p.id === reading.propertyId);
              return (
                <tr key={reading.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {reading.meterNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reading.meterType === 'water' ? '水表' : '电表'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未绑定'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reading.readingValue}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reading.rawValue || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reading.rawData || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatReadingDate(reading.readingDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${reading.readingType === 'auto' ? 'bg-blue-100 text-blue-800' : reading.readingType === 'remote' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                      {reading.readingType === 'auto' ? '自动' : reading.readingType === 'remote' ? '远程' : '人工'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {isAdmin() && (
                      <button
                        onClick={() => onDelete('meter-reading', reading.id)}
                        className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                      >
                        删除
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredReadings.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-sm text-gray-500">
                  暂无抄表记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MeterReadingList;
