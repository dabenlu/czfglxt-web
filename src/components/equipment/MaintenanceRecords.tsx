import React from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { MaintenanceRecord, Equipment, Property } from '../../types';

interface MaintenanceRecordsProps {
  maintenanceRecords: MaintenanceRecord[];
  equipment: Equipment[];
  properties: Property[];
  isAdmin: () => boolean;
  onOpenModal: (type: 'equipment' | 'maintenance', item?: unknown) => void;
  onDelete: (type: 'equipment' | 'maintenance', id: string) => void;
}

const MaintenanceRecords: React.FC<MaintenanceRecordsProps> = ({
  maintenanceRecords,
  equipment,
  properties,
  isAdmin,
  onOpenModal,
  onDelete
}) => {
  return (
    <div>
      <div className="mb-4">
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                设备
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                描述
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                日期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                费用
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {maintenanceRecords.map((record) => {
              const eq = equipment.find(e => e.id === record.equipmentId);
              const property = properties.find(p => p.id === record.propertyId);
              return (
                <tr key={record.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {eq?.name || '未分配'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未分配'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {record.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ¥{record.cost}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${record.status === '已完成' ? 'bg-green-100 text-green-800' : record.status === '处理中' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => onOpenModal('maintenance', record)}
                      className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                    >
                      编辑
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => onDelete('maintenance', record.id)}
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
      </div>
    </div>
  );
};

export default MaintenanceRecords;
