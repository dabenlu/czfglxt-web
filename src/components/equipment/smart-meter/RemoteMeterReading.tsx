import React, { useState } from 'react';
import { Zap, Droplets, RefreshCw, Check, X } from 'lucide-react';
import { SmartMeter, Property, MeterReading } from '../../../types';

interface RemoteMeterReadingProps {
  smartMeters: SmartMeter[];
  meterReadings: MeterReading[];
  properties: Property[];
  isAdmin: () => boolean;
  onAddMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const RemoteMeterReading: React.FC<RemoteMeterReadingProps> = ({
  smartMeters,
  meterReadings,
  properties,
  isAdmin,
  onAddMeterReading
}) => {
  const [status, setStatus] = useState<Record<string, 'idle' | 'reading' | 'success' | 'error'>>({});
  const [readingValue, setReadingValue] = useState<Record<string, number>>({});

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

  const getLatestReading = (meterId: string) => {
    const readings = meterReadings.filter(r => r.meterId === meterId);
    if (readings.length === 0) return null;
    return readings.sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime())[0];
  };

  const handleRemoteReading = (meter: SmartMeter) => {
    setStatus(prev => ({ ...prev, [meter.id]: 'reading' }));
    
    // 模拟远程抄表过程
    setTimeout(() => {
      // 生成随机读数作为模拟数据
      const randomValue = Math.floor(Math.random() * 1000) + 100;
      setReadingValue(prev => ({ ...prev, [meter.id]: randomValue }));
      setStatus(prev => ({ ...prev, [meter.id]: 'success' }));
      
      // 添加新的抄表记录
      if (onAddMeterReading) {
        onAddMeterReading({
          meterId: meter.id,
          meterNumber: meter.meterNumber,
          meterType: meter.meterType,
          propertyId: meter.propertyId,
          readingValue: randomValue,
          readingDate: new Date().toISOString(),
          readingType: 'remote'
        });
      }
      
      // 3秒后重置状态
      setTimeout(() => {
        setStatus(prev => ({ ...prev, [meter.id]: 'idle' }));
      }, 3000);
    }, 2000);
  };

  const filteredMeters = smartMeters;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-md font-medium text-gray-700">远程抄表</h4>
        <p className="text-sm text-gray-500">点击抄表按钮获取实时读数</p>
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
                通信协议
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                最新读数
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                最新抄表时间
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredMeters.map((meter) => {
              const property = properties.find(p => p.id === meter.propertyId);
              const latestReading = getLatestReading(meter.id);
              return (
                <tr key={meter.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {meter.meterNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      {meter.meterType === 'water' ? 
                        <Droplets size={16} className="text-blue-500 mr-2" /> : 
                        <Zap size={16} className="text-yellow-500 mr-2" />
                      }
                      {meter.meterType === 'water' ? '水表' : '电表'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未绑定'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.protocol.toUpperCase()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status[meter.id] === 'reading' ? 'bg-blue-100 text-blue-800' : status[meter.id] === 'success' ? 'bg-green-100 text-green-800' : status[meter.id] === 'error' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                      {status[meter.id] === 'reading' ? '抄表中...' : 
                       status[meter.id] === 'success' ? '成功' : 
                       status[meter.id] === 'error' ? '失败' : '就绪'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {readingValue[meter.id] ? readingValue[meter.id] : (latestReading ? latestReading.readingValue : '-')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {latestReading ? formatReadingDate(latestReading.readingDate) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleRemoteReading(meter)}
                      disabled={status[meter.id] === 'reading'}
                      className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${status[meter.id] === 'reading' ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-blue-900 text-white hover:bg-blue-800'}`}
                    >
                      {status[meter.id] === 'reading' ? (
                        <RefreshCw size={16} className="mr-1 animate-spin" />
                      ) : status[meter.id] === 'success' ? (
                        <Check size={16} className="mr-1" />
                      ) : status[meter.id] === 'error' ? (
                        <X size={16} className="mr-1" />
                      ) : (
                        <RefreshCw size={16} className="mr-1" />
                      )}
                      远程抄表
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredMeters.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-sm text-gray-500">
                  暂无可用的智能表具
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h5 className="font-medium text-blue-800 mb-2">操作说明</h5>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 点击"远程抄表"按钮获取表具的实时读数</li>
          <li>• 抄表过程需要2-3秒，请耐心等待</li>
          <li>• 抄表成功后会显示最新读数</li>
          <li>• 只有配置了通信协议的表具才能进行远程抄表</li>
        </ul>
      </div>
    </div>
  );
};

export default RemoteMeterReading;