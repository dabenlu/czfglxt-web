import React, { useState } from 'react';
import { Zap, Droplets, RefreshCw, Check, X, AlertCircle } from 'lucide-react';
import { SmartMeter, Property, MeterReading } from '../../../types';
import { AdapterFactory } from '../../../utils/protocolAdapters';

interface RemoteMeterReadingProps {
  smartMeters: SmartMeter[];
  meterReadings: MeterReading[];
  properties: Property[];
  onAddMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const RemoteMeterReading: React.FC<RemoteMeterReadingProps> = ({
  smartMeters,
  meterReadings,
  properties,
  onAddMeterReading
}) => {
  const [status, setStatus] = useState<Record<string, 'idle' | 'reading' | 'success' | 'error'>>({});
  const [readingValue, setReadingValue] = useState<Record<string, number>>({});
  const [errorMessage, setErrorMessage] = useState<Record<string, string>>({});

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

  const handleRemoteReading = async (meter: SmartMeter) => {
    setStatus(prev => ({ ...prev, [meter.id]: 'reading' }));
    setErrorMessage(prev => ({ ...prev, [meter.id]: '' }));
    
    try {
      const adapter = AdapterFactory.getAdapter(meter.protocol);
      const result = await adapter.readMeter(meter);
      
      if (result.success) {
        setReadingValue(prev => ({ ...prev, [meter.id]: result.value }));
        setStatus(prev => ({ ...prev, [meter.id]: 'success' }));
        
        if (onAddMeterReading) {
          onAddMeterReading({
            meterId: meter.id,
            meterNumber: meter.meterNumber,
            meterType: meter.meterType,
            propertyId: meter.propertyId,
            readingValue: result.value,
            rawValue: result.rawValue,
            rawData: result.rawData,
            readingDate: result.timestamp,
            readingType: 'remote'
          });
        }
        
        setTimeout(() => {
          setStatus(prev => ({ ...prev, [meter.id]: 'idle' }));
        }, 3000);
      } else {
        setStatus(prev => ({ ...prev, [meter.id]: 'error' }));
        setErrorMessage(prev => ({ ...prev, [meter.id]: result.error || '读取失败' }));
        
        setTimeout(() => {
          setStatus(prev => ({ ...prev, [meter.id]: 'idle' }));
        }, 5000);
      }
    } catch (error) {
      setStatus(prev => ({ ...prev, [meter.id]: 'error' }));
      setErrorMessage(prev => ({ ...prev, [meter.id]: error instanceof Error ? error.message : '未知错误' }));
      
      setTimeout(() => {
        setStatus(prev => ({ ...prev, [meter.id]: 'idle' }));
      }, 5000);
    }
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
                网关IP
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                从站地址
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                最新读数(m³)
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
                    {meter.ipAddress || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.slaveId || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      status[meter.id] === 'reading' ? 'bg-blue-100 text-blue-800' : 
                      status[meter.id] === 'success' ? 'bg-green-100 text-green-800' : 
                      status[meter.id] === 'error' ? 'bg-red-100 text-red-800' : 
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {status[meter.id] === 'reading' ? '抄表中...' : 
                       status[meter.id] === 'success' ? '成功' : 
                       status[meter.id] === 'error' ? '失败' : '就绪'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {readingValue[meter.id] !== undefined ? readingValue[meter.id] : (latestReading ? latestReading.readingValue : '-')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {latestReading ? formatReadingDate(latestReading.readingDate) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRemoteReading(meter)}
                        disabled={status[meter.id] === 'reading'}
                        className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                          status[meter.id] === 'reading' ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 
                          'bg-blue-900 text-white hover:bg-blue-800'
                        }`}
                        title={!meter.ipAddress ? '请先配置网关IP地址' : !meter.slaveId ? '请先配置从站地址' : '点击远程抄表'}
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
                    </div>
                    {errorMessage[meter.id] && (
                      <div className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle size={12} className="mr-1" />
                        {errorMessage[meter.id]}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredMeters.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-sm text-gray-500">
                  暂无可用的智能表具，请先在"水表管理"或"电表管理"中添加表具
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h5 className="font-medium text-blue-800 mb-2">操作说明</h5>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 添加表具时请填写<strong>网关IP地址</strong>和<strong>从站地址</strong></li>
          <li>• 网关IP：TAS-LAN-869网关的IP地址</li>
          <li>• 从站地址：水表的Modbus地址（查看水表标签或说明书）</li>
          <li>• 点击"远程抄表"按钮获取表具的实时读数</li>
          <li>• 抄表成功后会自动保存读数记录</li>
        </ul>
      </div>
    </div>
  );
};

export default RemoteMeterReading;
