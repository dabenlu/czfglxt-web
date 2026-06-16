import React from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { SmartMeter, MeterReading as MeterReadingType, MeterReadingRule, Property, Equipment } from '../types';
import SmartMeterManager from '../components/equipment/SmartMeterManager';
import EquipmentModal from '../components/equipment/EquipmentModal';

const MeterReading: React.FC = () => {
  const { 
    smartMeters, meterReadings, meterReadingRules, properties, 
    addSmartMeter, updateSmartMeter, deleteSmartMeter, 
    addMeterReading, updateMeterReading, deleteMeterReading, 
    addMeterReadingRule, updateMeterReadingRule, deleteMeterReadingRule, 
    setMeterReadings, addEquipment, updateEquipment, deleteEquipment, 
    maintenanceRecords, 
    activeSmartMeterTab, setActiveSmartMeterTab 
  } = useAppStore();
  const { isAdmin } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalType, setModalType] = React.useState<'smart-meter' | 'meter-reading' | 'meter-reading-rule'>('smart-meter');
  const [editingItem, setEditingItem] = React.useState<SmartMeter | MeterReadingType | MeterReadingRule | null>(null);
  const [currentMeterType, setCurrentMeterType] = React.useState<'water' | 'electricity'>('water');
  
  // 表单数据状态
  const [formData, setFormData] = React.useState({
    equipment: {
      name: '',
      type: '',
      propertyId: '',
      status: '正常',
      purchaseDate: new Date().toISOString().split('T')[0],
      warrantyEndDate: new Date().toISOString().split('T')[0],
    },
    maintenance: {
      equipmentId: '',
      propertyId: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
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
      rawValue: 0,
      rawData: undefined,
      readingDate: new Date().toISOString().slice(0, 19),
      readingType: 'manual' as 'auto' | 'manual' | 'remote',
    },
    meterReadingRule: {
      name: '',
      meterId: '',
      propertyId: '',
      meterType: 'water' as 'water' | 'electricity',
      readingTime: '12:00',
      cycle: 'monthly' as 'daily' | 'weekly' | 'monthly',
      weekDay: 1,
      monthDay: 1,
      useLastDay: false,
      active: true,
    },
  });

  const handleOpenModal = (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item?: SmartMeter | MeterReadingType | MeterReadingRule | null) => {
    setModalType(type);
    setEditingItem(item || null);
    
    // 重置表单数据
    if (type === 'smart-meter') {
      if (item) {
        const meter = item as SmartMeter;
        setFormData(prev => ({
          ...prev,
          smartMeter: {
            ...prev.smartMeter,
            meterNumber: meter.meterNumber,
            meterType: meter.meterType,
            propertyId: meter.propertyId,
            protocol: meter.protocol,
            port: meter.port || '',
            baudRate: meter.baudRate || 9600,
            slaveId: meter.slaveId || 1,
            ipAddress: meter.ipAddress || '',
            deviceAddress: meter.deviceAddress || '',
          }
        }));
      } else {
        // 如果是添加新表，根据当前标签页设置表类型
        const meterType = activeSmartMeterTab === 'electricity' ? 'electricity' : activeSmartMeterTab === 'water' ? 'water' : currentMeterType;
        setFormData(prev => ({
          ...prev,
          smartMeter: {
            ...prev.smartMeter,
            meterNumber: '',
            meterType: meterType,
            propertyId: '',
            port: '',
            ipAddress: '',
            deviceAddress: '',
          }
        }));
      }
    } else if (type === 'meter-reading') {
      if (item) {
        const reading = item as MeterReadingType;
        setFormData(prev => ({
          ...prev,
          meterReading: {
            ...prev.meterReading,
            meterId: reading.meterId,
            meterNumber: reading.meterNumber,
            meterType: reading.meterType,
            propertyId: reading.propertyId,
            rawValue: reading.rawValue,
            readingDate: reading.readingDate.slice(0, 19),
            readingType: reading.readingType,
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          meterReading: {
            ...prev.meterReading,
            meterId: '',
            meterNumber: '',
            propertyId: '',
            rawValue: 0,
            readingDate: new Date().toISOString().slice(0, 19),
            readingType: 'manual',
          }
        }));
      }
    } else if (type === 'meter-reading-rule') {
      if (item) {
        const rule = item as MeterReadingRule;
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            ...prev.meterReadingRule,
            name: rule.name,
            meterId: rule.meterId,
            propertyId: rule.propertyId,
            meterType: rule.meterType,
            readingTime: rule.readingTime,
            cycle: rule.cycle,
            weekDay: rule.weekDay || 1,
            monthDay: rule.monthDay || 1,
            useLastDay: rule.useLastDay || false,
            active: rule.active,
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          meterReadingRule: {
            ...prev.meterReadingRule,
            name: '',
            meterId: '',
            propertyId: '',
          }
        }));
      }
    }
    
    setIsModalOpen(true);
  };

  const handleBeforeOpenElectricityModal = () => {
    setCurrentMeterType('electricity');
  };

  const handleBeforeOpenWaterModal = () => {
    setCurrentMeterType('water');
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    // 处理嵌套对象的属性更新
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      
      // 特殊处理表具选择，选择表具后自动填充相关信息
      if (parent === 'meterReading' && child === 'meterId' && value) {
        const selectedMeter = smartMeters.find(m => m.id === value);
        if (selectedMeter) {
          setFormData(prev => ({
            ...prev,
            meterReading: {
              ...prev.meterReading,
              meterId: selectedMeter.id,
              meterNumber: selectedMeter.meterNumber,
              meterType: selectedMeter.meterType,
              propertyId: selectedMeter.propertyId
            }
          }));
          return;
        }
      }
      
      // 特殊处理抄表规则中的表具选择
      if (parent === 'meterReadingRule' && child === 'meterId' && value) {
        const selectedMeter = smartMeters.find(m => m.id === value);
        if (selectedMeter) {
          setFormData(prev => ({
            ...prev,
            meterReadingRule: {
              ...prev.meterReadingRule,
              meterId: selectedMeter.id,
              propertyId: selectedMeter.propertyId,
              meterType: selectedMeter.meterType
            }
          }));
          return;
        }
      }

      // 特殊处理抄表日期，自动追加秒数（datetime-local只支持到分钟）
      if (parent === 'meterReading' && child === 'readingDate' && value) {
        const dateWithSeconds = value.length === 16 ? value + ':00' : value;
        setFormData(prev => ({
          ...prev,
          meterReading: {
            ...prev.meterReading,
            readingDate: dateWithSeconds
          }
        }));
        return;
      }
      
      // 根据字段类型转换值
      let parsedValue: any = value;
      if (type === 'number' || child === 'rawValue' || child === 'baudRate' || child === 'slaveId' || child === 'monthDay' || child === 'weekDay') {
        parsedValue = value ? Number(value) : '';
      } else if (child === 'useLastDay' || child === 'active') {
        parsedValue = checked;
      }
      
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: parsedValue
        }
      }));
    } else {
      // 处理直接属性更新
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleDelete = (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', id: string) => {
    if (window.confirm('确定要删除吗？')) {
      switch (type) {
        case 'smart-meter':
          deleteSmartMeter(id);
          break;
        case 'meter-reading':
          deleteMeterReading(id);
          break;
        case 'meter-reading-rule':
          deleteMeterReadingRule(id);
          break;
      }
    }
  };

  const handleAddMeterReading = (reading: any) => {
    addMeterReading(reading);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">水电抄表</h1>
          <p className="text-gray-600">管理水电表和抄表记录</p>
        </div>
      </div>

      <SmartMeterManager
        smartMeters={smartMeters}
        meterReadings={meterReadings}
        meterReadingRules={meterReadingRules}
        properties={properties}
        isAdmin={isAdmin}
        activeSmartMeterTab={activeSmartMeterTab}
        onTabChange={setActiveSmartMeterTab}
        onOpenModal={handleOpenModal}
        onDelete={handleDelete}
        onAddMeterReading={handleAddMeterReading}
        onBeforeOpenElectricityModal={handleBeforeOpenElectricityModal}
        onBeforeOpenWaterModal={handleBeforeOpenWaterModal}
      />

      {/* 模态框组件 */}
      <EquipmentModal
        isOpen={isModalOpen}
        modalType={modalType}
        editingItem={editingItem}
        formData={formData}
        equipment={[]}
        properties={properties}
        smartMeters={smartMeters}
        activeSmartMeterTab={activeSmartMeterTab}
        onChange={handleChange}
        onSubmit={(e) => {
          e.preventDefault();
          
          if (modalType === 'smart-meter') {
            const data = {
              ...formData.smartMeter,
              protocol: formData.smartMeter.protocol as 'modbus-rtu',
              status: 'offline' as 'online' | 'offline' | 'error'
            };
            if (editingItem) {
              updateSmartMeter((editingItem as SmartMeter).id, data);
            } else {
              addSmartMeter(data);
            }
          } else if (modalType === 'meter-reading') {
            const data = formData.meterReading;
            if (editingItem) {
              updateMeterReading((editingItem as MeterReadingType).id, data);
            } else {
              addMeterReading(data);
            }
          } else if (modalType === 'meter-reading-rule') {
            const data = formData.meterReadingRule;
            if (editingItem) {
              updateMeterReadingRule((editingItem as MeterReadingRule).id, data);
            } else {
              addMeterReadingRule(data);
            }
          }
          
          handleCloseModal();
        }}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default MeterReading;
