import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus } from 'lucide-react';
import { 
  EquipmentList, 
  MaintenanceRecords, 
  EquipmentStatus, 
  EquipmentModal 
} from '../components/equipment';
import type { Equipment, MaintenanceRecord, SmartMeter, MeterReading, MeterReadingRule } from '../types';

const Equipment: React.FC = () => {
  const { 
    equipment, 
    properties, 
    maintenanceRecords, 
    smartMeters, 
    meterReadings, 
    meterReadingRules, 
    addEquipment, 
    updateEquipment, 
    deleteEquipment,
    addMaintenanceRecord,
    updateMaintenanceRecord,
    deleteMaintenanceRecord,
    addSmartMeter,
    updateSmartMeter,
    deleteSmartMeter,
    addMeterReading,
    updateMeterReading,
    deleteMeterReading,
    addMeterReadingRule,
    updateMeterReadingRule,
    deleteMeterReadingRule,
    updateMeterStatus
  } = useAppStore();
  const { isAdmin } = useAuthStore();

  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('equipment-active-tab');
    return saved === 'smart-meter' ? 'list' : (saved || 'list');
  });
  
  useEffect(() => {
    localStorage.setItem('equipment-active-tab', activeTab);
  }, [activeTab]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'equipment' | 'maintenance' | 'smart-meter' | 'meter-reading' | 'meter-reading-rule'>('equipment');
  const [editingItem, setEditingItem] = useState<Equipment | MaintenanceRecord | SmartMeter | MeterReading | MeterReadingRule | null>(null);
  const [formData, setFormData] = useState({
    equipment: {
      name: '',
      type: '',
      propertyId: '',
      status: '正常',
      purchaseDate: '',
      warrantyEndDate: '',
    },
    maintenance: {
      equipmentId: '',
      propertyId: '',
      description: '',
      date: '',
      cost: 0,
      status: '待处理',
    },
    smartMeter: {
      meterNumber: '',
      meterType: 'water' as 'water' | 'electricity',
      propertyId: '',
      protocol: 'modbus-rtu' as 'modbus-rtu' | 'modbus-tcp' | 'dlms' | 'mbus' | 'bacnet' | 'delixi',
      port: '',
      baudRate: 9600,
      slaveId: 1,
      ipAddress: '',
      deviceAddress: '',
    },
    meterReading: {
      meterId: '',
      meterNumber: '',
      meterType: 'water' as 'water' | 'electricity',
      propertyId: '',
      readingValue: 0,
      readingDate: new Date().toISOString().slice(0, 16),
      readingType: 'manual' as 'auto' | 'manual' | 'remote',
    },
    meterReadingRule: {
      name: '',
      meterId: '',
      propertyId: '',
      meterType: 'water' as 'water' | 'electricity',
      readingTime: '00:00',
      cycle: 'daily' as 'daily' | 'weekly' | 'monthly',
      weekDay: 1,
      monthDay: 1,
      useLastDay: false,
      active: true,
    },
  });

  const handleOpenModal = (type: 'equipment' | 'maintenance' | 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item: any = null) => {
    setModalType(type);
    if (item) {
      setEditingItem(item);
      if (type === 'equipment') {
        setFormData(prev => ({
          ...prev,
          equipment: {
            name: item.name,
            type: item.type,
            propertyId: item.propertyId,
            status: item.status,
            purchaseDate: item.purchaseDate,
            warrantyEndDate: item.warrantyEndDate,
          },
        }));
      } else if (type === 'maintenance') {
        setFormData(prev => ({
          ...prev,
          maintenance: {
            equipmentId: item.equipmentId,
            propertyId: item.propertyId,
            description: item.description,
            date: item.date,
            cost: item.cost,
            status: item.status,
          },
        }));
      } else if (type === 'smart-meter') {
        setFormData(prev => ({
          ...prev,
          smartMeter: {
            meterNumber: item.meterNumber,
            meterType: item.meterType,
            propertyId: item.propertyId,
            protocol: item.protocol,
            port: item.port || '',
            baudRate: item.baudRate || 9600,
            slaveId: item.slaveId || 1,
            ipAddress: item.ipAddress || '',
            deviceAddress: item.deviceAddress || '',
          },
        }));
      } else if (type === 'meter-reading') {
        setFormData(prev => ({
          ...prev,
          meterReading: {
            meterId: item.meterId,
            meterNumber: item.meterNumber,
            meterType: item.meterType,
            propertyId: item.propertyId,
            readingValue: item.readingValue,
            readingDate: item.readingDate,
            readingType: item.readingType,
          },
        }));
      } else if (type === 'meter-reading-rule') {
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            name: item.name,
            meterId: item.meterId || '',
            propertyId: item.propertyId || '',
            meterType: item.meterType,
            readingTime: item.readingTime,
            cycle: item.cycle,
            weekDay: item.weekDay || 1,
            monthDay: item.monthDay || 1,
            useLastDay: item.useLastDay || false,
            active: item.active,
          },
        }));
      }
    } else {
      setEditingItem(null);
      if (type === 'equipment') {
        setFormData(prev => ({
          ...prev,
          equipment: {
            name: '',
            type: '',
            propertyId: '',
            status: '正常',
            purchaseDate: '',
            warrantyEndDate: '',
          },
        }));
      } else if (type === 'maintenance') {
        setFormData(prev => ({
          ...prev,
          maintenance: {
            equipmentId: '',
            propertyId: '',
            description: '',
            date: '',
            cost: 0,
            status: '待处理',
          },
        }));
      } else if (type === 'smart-meter') {
        setFormData(prev => ({
          ...prev,
          smartMeter: {
            meterNumber: '',
            meterType: 'water' as 'water' | 'electricity',
            propertyId: '',
            protocol: 'modbus-rtu' as 'modbus-rtu' | 'modbus-tcp' | 'dlms' | 'mbus' | 'bacnet' | 'delixi',
            port: '',
            baudRate: 9600,
            slaveId: 1,
            ipAddress: '',
            deviceAddress: '',
          },
        }));
      } else if (type === 'meter-reading') {
        setFormData(prev => ({
          ...prev,
          meterReading: {
            meterId: '',
            meterNumber: '',
            meterType: 'water' as 'water' | 'electricity',
            propertyId: '',
            readingValue: 0,
            readingDate: new Date().toISOString().slice(0, 16),
            readingType: 'manual' as 'auto' | 'manual' | 'remote',
          },
        }));
      } else if (type === 'meter-reading-rule') {
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            name: '',
            meterId: '',
            propertyId: '',
            meterType: 'water' as 'water' | 'electricity',
            readingTime: '00:00',
            cycle: 'daily' as 'daily' | 'weekly' | 'monthly',
            weekDay: 1,
            monthDay: 1,
            useLastDay: false,
            active: true,
          },
        }));
      }
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    if (modalType === 'equipment') {
      setFormData(prev => ({
        ...prev,
        equipment: {
          ...prev.equipment,
          [name]: value
        },
      }));
    } else if (modalType === 'maintenance') {
      setFormData(prev => ({
        ...prev,
        maintenance: {
          ...prev.maintenance,
          [name]: name === 'cost' ? parseFloat(value) : value
        },
      }));
    } else if (modalType === 'smart-meter') {
      setFormData(prev => ({
        ...prev,
        smartMeter: {
          ...prev.smartMeter,
          [name]: name === 'baudRate' || name === 'slaveId' ? parseInt(value) : value
        },
      }));
    } else if (modalType === 'meter-reading') {
      if (name.startsWith('meterReading.')) {
        const fieldName = name.replace('meterReading.', '');
        setFormData(prev => ({
          ...prev,
          meterReading: {
            ...prev.meterReading,
            [fieldName]: fieldName === 'readingValue' ? parseFloat(value) : value
          },
        }));
      }
    } else if (modalType === 'meter-reading-rule') {
      if (name.startsWith('meterReadingRule.')) {
        const fieldName = name.replace('meterReadingRule.', '');
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            ...prev.meterReadingRule,
            [fieldName]: fieldName === 'weekDay' || fieldName === 'monthDay' ? parseInt(value) : fieldName === 'useLastDay' || fieldName === 'active' ? checked : value
          },
        }));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'equipment') {
      if (editingItem) {
        updateEquipment((editingItem as Equipment).id, formData.equipment);
      } else {
        addEquipment(formData.equipment);
      }
    } else if (modalType === 'maintenance') {
      if (editingItem) {
        updateMaintenanceRecord((editingItem as MaintenanceRecord).id, formData.maintenance);
      } else {
        addMaintenanceRecord(formData.maintenance);
      }
    } else if (modalType === 'smart-meter') {
      if (editingItem) {
        updateSmartMeter((editingItem as SmartMeter).id, {
          ...formData.smartMeter,
          status: (editingItem as SmartMeter).status
        });
      } else {
        addSmartMeter({
          ...formData.smartMeter,
          status: 'offline' as 'online' | 'offline' | 'error'
        });
      }
    } else if (modalType === 'meter-reading') {
      if (editingItem) {
        updateMeterReading((editingItem as MeterReading).id, formData.meterReading);
      } else {
        addMeterReading(formData.meterReading);
      }
    } else if (modalType === 'meter-reading-rule') {
      if (editingItem) {
        updateMeterReadingRule((editingItem as MeterReadingRule).id, formData.meterReadingRule);
      } else {
        addMeterReadingRule(formData.meterReadingRule);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = (type: 'equipment' | 'maintenance' | 'smart-meter' | 'meter-reading' | 'meter-reading-rule', id: string) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      if (type === 'equipment') {
        deleteEquipment(id);
      } else if (type === 'maintenance') {
        deleteMaintenanceRecord(id);
      } else if (type === 'smart-meter') {
        deleteSmartMeter(id);
      } else if (type === 'meter-reading') {
        deleteMeterReading(id);
      } else if (type === 'meter-reading-rule') {
        deleteMeterReadingRule(id);
      }
    }
  };



  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">设备管理</h1>
          <p className="text-gray-600">管理所有设备和维护记录</p>
        </div>
        {activeTab === 'list' && (
          <button
            onClick={() => handleOpenModal('equipment')}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} className="mr-2" />
            添加设备
          </button>
        )}
        {activeTab === 'maintenance' && (
          <button
            onClick={() => handleOpenModal('maintenance')}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} className="mr-2" />
            添加记录
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'list' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              设备列表
            </button>
            <button
              onClick={() => setActiveTab('maintenance')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'maintenance' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              维护记录
            </button>
            <button
              onClick={() => setActiveTab('status')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'status' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              设备状态
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'list' && (
            <EquipmentList
              equipment={equipment}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={handleOpenModal}
              onDelete={handleDelete}
            />
          )}

          {activeTab === 'maintenance' && (
            <MaintenanceRecords
              maintenanceRecords={maintenanceRecords}
              equipment={equipment}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={handleOpenModal}
              onDelete={handleDelete}
            />
          )}

          {activeTab === 'status' && (
            <EquipmentStatus
              equipment={equipment}
              properties={properties}
            />
          )}


        </div>
      </div>

      <EquipmentModal
        isOpen={isModalOpen}
        modalType={modalType}
        editingItem={editingItem}
        formData={formData}
        equipment={equipment}
        properties={properties}
        smartMeters={[]}
        activeSmartMeterTab="reading"
        onChange={handleChange}
        onSubmit={handleSubmit}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default Equipment;
