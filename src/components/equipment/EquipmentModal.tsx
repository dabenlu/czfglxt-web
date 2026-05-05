import React from 'react';
import { Equipment, Property, SmartMeter } from '../../types';

interface FormData {
  equipment: {
    name: string;
    type: string;
    propertyId: string;
    status: string;
    purchaseDate: string;
    warrantyEndDate: string;
  };
  maintenance: {
    equipmentId: string;
    propertyId: string;
    description: string;
    date: string;
    cost: number;
    status: string;
  };
  smartMeter: {
    meterNumber: string;
    meterType: 'water' | 'electricity';
    propertyId: string;
    protocol: 'modbus-rtu' | 'modbus-tcp' | 'dlms' | 'mbus' | 'bacnet' | 'delixi';
    port: string;
    baudRate: number;
    slaveId: number;
    ipAddress: string;
    deviceAddress: string;
  };
  meterReading: {
    meterId: string;
    meterNumber: string;
    meterType: 'water' | 'electricity';
    propertyId: string;
    readingValue: number;
    rawValue?: number;
    rawData?: string;
    readingDate: string;
    readingType: 'auto' | 'manual' | 'remote';
  };
  meterReadingRule: {
    name: string;
    meterId: string;
    propertyId: string;
    meterType: 'water' | 'electricity';
    readingTime: string;
    cycle: 'daily' | 'weekly' | 'monthly';
    weekDay: number;
    monthDay: number;
    useLastDay: boolean;
    active: boolean;
  };
}

interface EquipmentModalProps {
  isOpen: boolean;
  modalType: 'equipment' | 'maintenance' | 'smart-meter' | 'meter-reading' | 'meter-reading-rule';
  editingItem: unknown;
  formData: FormData;
  equipment: Equipment[];
  properties: Property[];
  smartMeters: SmartMeter[];
  activeSmartMeterTab: string;
  onChange: (e: React.ChangeEvent<unknown>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const EquipmentModal: React.FC<EquipmentModalProps> = ({
  isOpen,
  modalType,
  editingItem,
  formData,
  equipment,
  properties,
  smartMeters,
  activeSmartMeterTab,
  onChange,
  onSubmit,
  onClose
}) => {
  if (!isOpen) return null;

  const getModalTitle = () => {
    const prefix = editingItem ? '编辑' : '添加';
    if (modalType === 'smart-meter') {
      // 根据当前activeSmartMeterTab或表单数据判断表类型
      const isElectricity = activeSmartMeterTab === 'electricity' || 
        formData.smartMeter.meterType === 'electricity';
      return `${prefix}${isElectricity ? '电表' : '水表'}`;
    }
    const suffix = modalType === 'equipment' ? '设备' 
      : modalType === 'maintenance' ? '维护记录' 
      : modalType === 'meter-reading' ? '抄表记录' 
      : '抄表规则';
    return `${prefix}${suffix}`;
  };

  const getMeterNumberLabel = () => {
    const isElectricity = activeSmartMeterTab === 'electricity' || 
      formData.smartMeter.meterType === 'electricity';
    return isElectricity ? '电表编号' : '水表编号';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {getModalTitle()}
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          {modalType === 'equipment' && (
            <>
              <div>
                <label htmlFor="equipment.name" className="block text-sm font-medium text-gray-700 mb-1">
                  设备名称
                </label>
                <input
                  type="text"
                  id="equipment.name"
                  name="equipment.name"
                  value={formData.equipment.name}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="equipment.type" className="block text-sm font-medium text-gray-700 mb-1">
                  类型
                </label>
                <input
                  type="text"
                  id="equipment.type"
                  name="equipment.type"
                  value={formData.equipment.type}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="equipment.propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                  房源
                </label>
                <select
                  id="equipment.propertyId"
                  name="equipment.propertyId"
                  value={formData.equipment.propertyId}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="equipment.status" className="block text-sm font-medium text-gray-700 mb-1">
                  状态
                </label>
                <select
                  id="equipment.status"
                  name="equipment.status"
                  value={formData.equipment.status}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="正常">正常</option>
                  <option value="需要维修">需要维修</option>
                  <option value="已损坏">已损坏</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="equipment.purchaseDate" className="block text-sm font-medium text-gray-700 mb-1">
                    购买日期
                  </label>
                  <input
                    type="date"
                    id="equipment.purchaseDate"
                    name="equipment.purchaseDate"
                    value={formData.equipment.purchaseDate}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="equipment.warrantyEndDate" className="block text-sm font-medium text-gray-700 mb-1">
                    保修期结束日期
                  </label>
                  <input
                    type="date"
                    id="equipment.warrantyEndDate"
                    name="equipment.warrantyEndDate"
                    value={formData.equipment.warrantyEndDate}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </>
          )}

          {modalType === 'maintenance' && (
            <>
              <div>
                <label htmlFor="maintenance.equipmentId" className="block text-sm font-medium text-gray-700 mb-1">
                  设备
                </label>
                <select
                  id="maintenance.equipmentId"
                  name="maintenance.equipmentId"
                  value={formData.maintenance.equipmentId}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择</option>
                  {equipment.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="maintenance.propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                  房源
                </label>
                <select
                  id="maintenance.propertyId"
                  name="maintenance.propertyId"
                  value={formData.maintenance.propertyId}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="maintenance.description" className="block text-sm font-medium text-gray-700 mb-1">
                  描述
                </label>
                <textarea
                  id="maintenance.description"
                  name="maintenance.description"
                  value={formData.maintenance.description}
                  onChange={onChange}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="maintenance.date" className="block text-sm font-medium text-gray-700 mb-1">
                    日期
                  </label>
                  <input
                    type="date"
                    id="maintenance.date"
                    name="maintenance.date"
                    value={formData.maintenance.date}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="maintenance.cost" className="block text-sm font-medium text-gray-700 mb-1">
                    费用 (¥)
                  </label>
                  <input
                    type="number"
                    id="maintenance.cost"
                    name="maintenance.cost"
                    value={formData.maintenance.cost}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="maintenance.status" className="block text-sm font-medium text-gray-700 mb-1">
                  状态
                </label>
                <select
                  id="maintenance.status"
                  name="maintenance.status"
                  value={formData.maintenance.status}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="待处理">待处理</option>
                  <option value="处理中">处理中</option>
                  <option value="已完成">已完成</option>
                </select>
              </div>
            </>
          )}

          {modalType === 'smart-meter' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="smartMeter.meterNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    {getMeterNumberLabel()}
                  </label>
                  <input
                    type="text"
                    id="smartMeter.meterNumber"
                    name="smartMeter.meterNumber"
                    value={formData.smartMeter.meterNumber}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="smartMeter.meterType" className="block text-sm font-medium text-gray-700 mb-1">
                    类型
                  </label>
                  {activeSmartMeterTab === 'electricity' || activeSmartMeterTab === 'water' || editingItem ? (
                    <>
                      <input
                        type="hidden"
                        id="smartMeter.meterType"
                        name="smartMeter.meterType"
                        value={formData.smartMeter.meterType}
                      />
                      <input
                        type="text"
                        value={formData.smartMeter.meterType === 'electricity' ? '电表' : '水表'}
                        readOnly
                        className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
                      />
                    </>
                  ) : (
                    <select
                      id="smartMeter.meterType"
                      name="smartMeter.meterType"
                      value={formData.smartMeter.meterType}
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="water">水表</option>
                      <option value="electricity">电表</option>
                    </select>
                  )}
                </div>
              </div>
              <div>
                <label htmlFor="smartMeter.propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                  绑定房号
                </label>
                <select
                  id="smartMeter.propertyId"
                  name="smartMeter.propertyId"
                  value={formData.smartMeter.propertyId}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择房号</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="smartMeter.protocol" className="block text-sm font-medium text-gray-700 mb-1">
                  通信协议
                </label>
                <select
                  id="smartMeter.protocol"
                  name="smartMeter.protocol"
                  value={formData.smartMeter.protocol}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="modbus-rtu">Modbus RTU (485)</option>
                  <option value="modbus-tcp">Modbus TCP</option>
                  <option value="delixi">德力西电表</option>
                  <option value="dlms">DLMS</option>
                  <option value="mbus">M-Bus</option>
                  <option value="bacnet">BACnet</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="smartMeter.port" className="block text-sm font-medium text-gray-700 mb-1">
                    端口/地址
                  </label>
                  <input
                    type="text"
                    id="smartMeter.port"
                    name="smartMeter.port"
                    value={formData.smartMeter.port}
                    onChange={onChange}
                    placeholder={formData.smartMeter.protocol === 'modbus-rtu' ? '例如：/dev/ttyUSB0 或 COM1' : '例如：502'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="smartMeter.ipAddress" className="block text-sm font-medium text-gray-700 mb-1">
                    IP地址
                  </label>
                  <input
                    type="text"
                    id="smartMeter.ipAddress"
                    name="smartMeter.ipAddress"
                    value={formData.smartMeter.ipAddress}
                    onChange={onChange}
                    placeholder="例如：192.168.1.100"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="smartMeter.deviceAddress" className="block text-sm font-medium text-gray-700 mb-1">
                    设备地址
                  </label>
                  <input
                    type="text"
                    id="smartMeter.deviceAddress"
                    name="smartMeter.deviceAddress"
                    value={formData.smartMeter.deviceAddress}
                    onChange={onChange}
                    placeholder="例如：1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="smartMeter.baudRate" className="block text-sm font-medium text-gray-700 mb-1">
                    波特率
                  </label>
                  <select
                    id="smartMeter.baudRate"
                    name="smartMeter.baudRate"
                    value={formData.smartMeter.baudRate}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={2400}>2400</option>
                    <option value={4800}>4800</option>
                    <option value={9600}>9600</option>
                    <option value={19200}>19200</option>
                    <option value={38400}>38400</option>
                    <option value={57600}>57600</option>
                    <option value={115200}>115200</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="smartMeter.slaveId" className="block text-sm font-medium text-gray-700 mb-1">
                    从站地址
                  </label>
                  <input
                    type="number"
                    id="smartMeter.slaveId"
                    name="smartMeter.slaveId"
                    min="1"
                    max="247"
                    value={formData.smartMeter.slaveId}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </>
          )}

          {modalType === 'meter-reading' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="meterReading.meterId" className="block text-sm font-medium text-gray-700 mb-1">
                    选择表具
                  </label>
                  <select
                    id="meterReading.meterId"
                    name="meterReading.meterId"
                    value={formData.meterReading.meterId}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">请选择表具</option>
                    {smartMeters.map((meter) => (
                      <option key={meter.id} value={meter.id}>
                        {meter.meterNumber} ({meter.meterType === 'water' ? '水表' : '电表'}) - {properties.find(p => p.id === meter.propertyId)?.name || '未绑定'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="meterReading.meterType" className="block text-sm font-medium text-gray-700 mb-1">
                    表类型
                  </label>
                  <input
                    type="text"
                    id="meterReading.meterType"
                    name="meterReading.meterType"
                    value={formData.meterReading.meterType === 'water' ? '水表' : '电表'}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="meterReading.meterNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    表编号
                  </label>
                  <input
                    type="text"
                    id="meterReading.meterNumber"
                    name="meterReading.meterNumber"
                    value={formData.meterReading.meterNumber}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
                  />
                </div>
                <div>
                  <label htmlFor="meterReading.propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                    房号
                  </label>
                  <input
                    type="text"
                    id="meterReading.propertyId"
                    name="meterReading.propertyId"
                    value={properties.find(p => p.id === formData.meterReading.propertyId)?.name || '未绑定'}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="meterReading.readingValue" className="block text-sm font-medium text-gray-700 mb-1">
                    抄表值
                  </label>
                  <input
                    type="number"
                    id="meterReading.readingValue"
                    name="meterReading.readingValue"
                    value={formData.meterReading.readingValue}
                    onChange={onChange}
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="meterReading.readingDate" className="block text-sm font-medium text-gray-700 mb-1">
                    抄表日期
                  </label>
                  <input
                    type="datetime-local"
                    id="meterReading.readingDate"
                    name="meterReading.readingDate"
                    value={formData.meterReading.readingDate}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="meterReading.readingType" className="block text-sm font-medium text-gray-700 mb-1">
                  抄表类型
                </label>
                <input
                  type="text"
                  id="meterReading.readingType"
                  name="meterReading.readingType"
                  value="人工抄表"
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
                />
                <input
                  type="hidden"
                  name="meterReading.readingType"
                  value="manual"
                />
              </div>
            </>
          )}

          {modalType === 'meter-reading-rule' && (
            <>
              <div>
                <label htmlFor="meterReadingRule.name" className="block text-sm font-medium text-gray-700 mb-1">
                  规则名称
                </label>
                <input
                  type="text"
                  id="meterReadingRule.name"
                  name="meterReadingRule.name"
                  value={formData.meterReadingRule.name}
                  onChange={onChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="meterReadingRule.meterId" className="block text-sm font-medium text-gray-700 mb-1">
                    选择表具
                  </label>
                  <select
                    id="meterReadingRule.meterId"
                    name="meterReadingRule.meterId"
                    value={formData.meterReadingRule.meterId}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">请选择表具</option>
                    {smartMeters.map((meter) => (
                      <option key={meter.id} value={meter.id}>
                        {meter.meterNumber} ({meter.meterType === 'water' ? '水表' : '电表'}) - {properties.find(p => p.id === meter.propertyId)?.name || '未绑定'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="meterReadingRule.propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                    房号
                  </label>
                  <select
                    id="meterReadingRule.propertyId"
                    name="meterReadingRule.propertyId"
                    value={formData.meterReadingRule.propertyId}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">请选择房号</option>
                    {properties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="meterReadingRule.readingTime" className="block text-sm font-medium text-gray-700 mb-1">
                    抄表时间
                  </label>
                  <input
                    type="time"
                    id="meterReadingRule.readingTime"
                    name="meterReadingRule.readingTime"
                    value={formData.meterReadingRule.readingTime}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="meterReadingRule.cycle" className="block text-sm font-medium text-gray-700 mb-1">
                    抄表周期
                  </label>
                  <select
                    id="meterReadingRule.cycle"
                    name="meterReadingRule.cycle"
                    value={formData.meterReadingRule.cycle}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="daily">每天</option>
                    <option value="weekly">每周</option>
                    <option value="monthly">每月</option>
                  </select>
                </div>
              </div>
              
              {formData.meterReadingRule.cycle === 'weekly' && (
                <div className="mt-4">
                  <label htmlFor="meterReadingRule.weekDay" className="block text-sm font-medium text-gray-700 mb-1">
                    周几
                  </label>
                  <select
                    id="meterReadingRule.weekDay"
                    name="meterReadingRule.weekDay"
                    value={formData.meterReadingRule.weekDay}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="1">周一</option>
                    <option value="2">周二</option>
                    <option value="3">周三</option>
                    <option value="4">周四</option>
                    <option value="5">周五</option>
                    <option value="6">周六</option>
                    <option value="7">周日</option>
                  </select>
                </div>
              )}
              
              {formData.meterReadingRule.cycle === 'monthly' && (
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="meterReadingRule.monthDay" className="block text-sm font-medium text-gray-700 mb-1">
                      每月几日
                    </label>
                    <select
                      id="meterReadingRule.monthDay"
                      name="meterReadingRule.monthDay"
                      value={formData.meterReadingRule.monthDay}
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={formData.meterReadingRule.useLastDay}
                    >
                      {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>{day}日</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="meterReadingRule.useLastDay"
                      name="meterReadingRule.useLastDay"
                      checked={formData.meterReadingRule.useLastDay}
                      onChange={onChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="meterReadingRule.useLastDay" className="ml-2 block text-sm text-gray-700">
                      使用每月最后一天
                    </label>
                  </div>
                </div>
              )}
              
              <div className="flex items-center mt-4">
                <input
                  type="checkbox"
                  id="meterReadingRule.active"
                  name="meterReadingRule.active"
                  checked={formData.meterReadingRule.active}
                  onChange={onChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="meterReadingRule.active" className="ml-2 block text-sm text-gray-700">
                  启用规则
                </label>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
            >
              {editingItem ? '保存修改' : '添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EquipmentModal;
