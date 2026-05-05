import React from 'react';
import { Plus, Edit, Trash2, Clock, Wifi, Loader2 } from 'lucide-react';
import { SmartMeter, Property } from '../../../types';
import { useAppStore } from '../../../store/appStore';

interface ElectricityMeterListProps {
  smartMeters: SmartMeter[];
  properties: Property[];
  isAdmin: () => boolean;
  onOpenModal: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item?: unknown) => void;
  onDelete: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', id: string) => void;
  onBeforeOpenModal?: () => void;
}

const ElectricityMeterList: React.FC<ElectricityMeterListProps> = ({
  smartMeters,
  properties,
  isAdmin,
  onOpenModal,
  onDelete,
  onBeforeOpenModal
}) => {
  const updateMeterStatus = useAppStore(state => state.updateMeterStatus);
  const [checking, setChecking] = React.useState<Set<string>>(new Set());

  const handleAddMeter = () => {
    if (onBeforeOpenModal) {
      onBeforeOpenModal();
    }
    onOpenModal('smart-meter');
  };

  const handleCheckCommunication = async (meterId: string) => {
    setChecking(prev => new Set(prev).add(meterId));
    try {
      await updateMeterStatus(meterId);
    } finally {
      setChecking(prev => {
        const newSet = new Set(prev);
        newSet.delete(meterId);
        return newSet;
      });
    }
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-md font-medium text-gray-700">电表列表</h4>
        <button
          onClick={handleAddMeter}
          className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
        >
          <Plus size={18} className="mr-2" />
          添加电表
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                表编号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                协议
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
                最后检测
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {smartMeters.filter(meter => meter.meterType === 'electricity').map((meter) => {
              const property = properties.find(p => p.id === meter.propertyId);
              return (
                <tr key={meter.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {meter.meterNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未绑定'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.protocol === 'modbus-rtu' ? 'Modbus RTU' : 'Modbus TCP'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.ipAddress || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.slaveId || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${meter.status === 'online' ? 'bg-green-100 text-green-800' : meter.status === 'error' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {meter.status === 'online' ? '在线' : meter.status === 'error' ? '异常' : '离线'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock size={14} className="mr-1 text-gray-400" />
                      {formatDateTime(meter.lastCheckTime)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleCheckCommunication(meter.id)}
                      disabled={checking.has(meter.id)}
                      className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed flex items-center"
                      title="通讯检测"
                    >
                      {checking.has(meter.id) ? (
                        <Loader2 size={14} className="animate-spin mr-1" />
                      ) : (
                        <Wifi size={14} className="mr-1" />
                      )}
                      通讯检测
                    </button>
                    <button
                      onClick={() => onOpenModal('smart-meter', meter)}
                      className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                    >
                      编辑
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => onDelete('smart-meter', meter.id)}
                        className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                      >
                        删除
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ElectricityMeterList;
