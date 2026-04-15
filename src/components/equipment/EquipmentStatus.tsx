import React from 'react';
import { Equipment, Property } from '../../types';

interface EquipmentStatusProps {
  equipment: Equipment[];
  properties: Property[];
}

const EquipmentStatus: React.FC<EquipmentStatusProps> = ({ equipment, properties }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">设备状态</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equipment.map((eq) => {
          const property = properties.find(p => p.id === eq.propertyId);
          return (
            <div key={eq.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{eq.name}</h4>
                  <p className="text-sm text-gray-500">{eq.type}</p>
                </div>
                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${eq.status === '正常' ? 'bg-green-100 text-green-800' : eq.status === '需要维修' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                  {eq.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <p><strong>房源:</strong> {property?.name || '未分配'}</p>
                <p><strong>购买日期:</strong> {eq.purchaseDate}</p>
                <p><strong>保修期结束:</strong> {eq.warrantyEndDate}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EquipmentStatus;
