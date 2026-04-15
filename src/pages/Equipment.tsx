import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { 
  EquipmentList, 
  MaintenanceRecords, 
  EquipmentStatus, 
  SmartMeterManager,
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
    deleteMeterReading,
    addMeterReadingRule,
    updateMeterReadingRule,
    deleteMeterReadingRule
  } = useAppStore();
  const { isAdmin } = useAuthStore();

  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('equipment-active-tab');
    return saved || 'smart-meter';
  });
  
  const [activeSmartMeterTab, setActiveSmartMeterTab] = useState(() => {
    const saved = localStorage.getItem('equipment-smart-meter-tab');
    return saved || 'reading';
  });
  
  const [currentSmartMeterTab, setCurrentSmartMeterTab] = useState(() => {
    const saved = localStorage.getItem('equipment-smart-meter-tab');
    return saved || 'reading';
  });

  useEffect(() => {
    localStorage.setItem('equipment-active-tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('equipment-smart-meter-tab', activeSmartMeterTab);
  }, [activeSmartMeterTab]);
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
      protocol: 'modbus-rtu' as 'modbus-rtu',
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
      readingDate: new Date().toISOString().substring(0, 16),
      readingType: 'manual' as 'auto' | 'manual' | 'remote',
    },
    meterReadingRule: {
      name: '',
      meterId: '',
      propertyId: '',
      meterType: 'water' as 'water' | 'electricity',
      readingTime: '03:00',
      cycle: 'monthly' as 'daily' | 'weekly' | 'monthly',
      weekDay: 1,
      monthDay: 1,
      useLastDay: false,
      active: true,
    },
  });

  const handleOpenModal = (type: 'equipment' | 'maintenance' | 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item: Equipment | MaintenanceRecord | SmartMeter | MeterReading | MeterReadingRule | null = null) => {
    setCurrentSmartMeterTab(activeSmartMeterTab);
    setModalType(type);
    if (item) {
      setEditingItem(item);
      if (type === 'equipment') {
        const eqItem = item as Equipment;
        setFormData(prev => ({
          ...prev,
          equipment: {
            name: eqItem.name,
            type: eqItem.type,
            propertyId: eqItem.propertyId,
            status: eqItem.status,
            purchaseDate: eqItem.purchaseDate,
            warrantyEndDate: eqItem.warrantyEndDate,
          },
        }));
      } else if (type === 'maintenance') {
        const mrItem = item as MaintenanceRecord;
        setFormData(prev => ({
          ...prev,
          maintenance: {
            equipmentId: mrItem.equipmentId,
            propertyId: mrItem.propertyId,
            description: mrItem.description,
            date: mrItem.date,
            cost: mrItem.cost,
            status: mrItem.status,
          },
        }));
      } else if (type === 'smart-meter') {
        const smItem = item as SmartMeter;
        setFormData(prev => ({
          ...prev,
          smartMeter: {
            meterNumber: smItem.meterNumber,
            meterType: smItem.meterType,
            propertyId: smItem.propertyId,
            protocol: smItem.protocol,
            port: smItem.port,
            baudRate: smItem.baudRate,
            slaveId: smItem.slaveId,
            ipAddress: smItem.ipAddress,
            deviceAddress: smItem.deviceAddress,
          },
        }));
      } else if (type === 'meter-reading') {
        const mrItem = item as MeterReading;
        setFormData(prev => ({
          ...prev,
          meterReading: {
            meterId: mrItem.meterId,
            meterNumber: mrItem.meterNumber,
            meterType: mrItem.meterType,
            propertyId: mrItem.propertyId,
            readingValue: mrItem.readingValue,
            readingDate: mrItem.readingDate,
            readingType: mrItem.readingType,
          },
        }));
      } else if (type === 'meter-reading-rule') {
        const mrrItem = item as MeterReadingRule;
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            name: mrrItem.name,
            meterId: mrrItem.meterId,
            propertyId: mrrItem.propertyId,
            meterType: mrrItem.meterType,
            readingTime: mrrItem.readingTime,
            cycle: mrrItem.cycle,
            weekDay: mrrItem.weekDay || 1,
            monthDay: mrrItem.monthDay || 1,
            useLastDay: mrrItem.useLastDay || false,
            active: mrrItem.active,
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
            meterType: activeSmartMeterTab === 'electricity' ? 'electricity' : activeSmartMeterTab === 'water' ? 'water' : 'water' as 'water' | 'electricity',
            propertyId: '',
            protocol: 'modbus-rtu' as 'modbus-rtu',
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
            readingDate: new Date().toISOString().substring(0, 16),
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
            readingTime: new Date().toISOString().substring(11, 16),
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
    setActiveSmartMeterTab(currentSmartMeterTab);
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
      if (name === 'meterId') {
        const meterId = value;
        const meter = smartMeters.find(m => m.id === meterId);
        if (meter) {
          setFormData(prev => ({
            ...prev,
            meterReading: {
              ...prev.meterReading,
              meterId,
              meterNumber: meter.meterNumber,
              meterType: meter.meterType,
              propertyId: meter.propertyId
            }
          }));
        }
      } else {
        setFormData(prev => ({
          ...prev,
          meterReading: {
            ...prev.meterReading,
            [name]: name === 'readingValue' ? parseFloat(value) : value
          },
        }));
      }
    } else if (modalType === 'meter-reading-rule') {
      if (name === 'meterId') {
        const meterId = value;
        const meter = smartMeters.find(m => m.id === meterId);
        if (meter) {
          const property = properties.find(p => p.id === meter.propertyId);
          const meterTypeText = meter.meterType === 'water' ? '水表' : '电表';
          const ruleName = property ? `${property.name} ${meterTypeText}抄表规则` : `${meterTypeText}抄表规则`;
          
          setFormData(prev => ({
            ...prev,
            meterReadingRule: {
              ...prev.meterReadingRule,
              meterId,
              meterType: meter.meterType,
              propertyId: meter.propertyId,
              name: ruleName
            }
          }));
        }
      } else if (name === 'propertyId') {
        const propertyId = value;
        const property = properties.find(p => p.id === propertyId);
        const meterTypeText = formData.meterReadingRule.meterType === 'water' ? '水表' : '电表';
        const ruleName = property ? `${property.name} ${meterTypeText}抄表规则` : `${meterTypeText}抄表规则`;
        
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            ...prev.meterReadingRule,
            propertyId,
            name: ruleName
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            ...prev.meterReadingRule,
            [name]: name === 'weekDay' || name === 'monthDay' ? parseInt(value) : type === 'checkbox' ? checked : value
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
        updateSmartMeter((editingItem as SmartMeter).id, formData.smartMeter);
      } else {
        addSmartMeter({ ...formData.smartMeter, status: 'offline' });
      }
    } else if (modalType === 'meter-reading') {
      if (!editingItem) {
        // 确保抄表类型为人工抄表
        addMeterReading({
          ...formData.meterReading,
          readingType: 'manual'
        });
      }
    } else if (modalType === 'meter-reading-rule') {
      if (editingItem) {
        updateMeterReadingRule((editingItem as MeterReadingRule).id, formData.meterReadingRule);
      } else {
        addMeterReadingRule(formData.meterReadingRule);
      }
    }
    setIsModalOpen(false);
    setActiveSmartMeterTab(currentSmartMeterTab);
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

  const handleSmartMeterTabChange = (tab: string) => {
    setActiveSmartMeterTab(tab);
    setCurrentSmartMeterTab(tab);
  };

  const handleBeforeOpenElectricityModal = () => {
    setFormData(prev => ({
      ...prev,
      smartMeter: {
        ...prev.smartMeter,
        meterType: 'electricity'
      }
    }));
  };

  const handleBeforeOpenWaterModal = () => {
    setFormData(prev => ({
      ...prev,
      smartMeter: {
        ...prev.smartMeter,
        meterType: 'water'
      }
    }));
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">设备管理</h1>
          <p className="text-gray-600">管理所有设备和维护记录</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('smart-meter')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'smart-meter' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              水电抄表
            </button>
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

          {activeTab === 'smart-meter' && (
            <SmartMeterManager
              smartMeters={smartMeters}
              meterReadings={meterReadings}
              meterReadingRules={meterReadingRules}
              properties={properties}
              isAdmin={isAdmin}
              activeSmartMeterTab={activeSmartMeterTab}
              onTabChange={handleSmartMeterTabChange}
              onOpenModal={handleOpenModal}
              onDelete={handleDelete}
              onAddMeterReading={addMeterReading}
              onBeforeOpenElectricityModal={handleBeforeOpenElectricityModal}
              onBeforeOpenWaterModal={handleBeforeOpenWaterModal}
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
        smartMeters={smartMeters}
        activeSmartMeterTab={activeSmartMeterTab}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default Equipment;
