import React from 'react';
import { SmartMeter, MeterReading, MeterReadingRule, Property } from '../../types';
import { featureFlags } from '../../config/featureFlags';
import { ElectricityMeterList, WaterMeterList, MeterReadingList, MeterReadingRules, RemoteMeterReading, ManualMeterReading } from './smart-meter';

interface SmartMeterManagerProps {
  smartMeters: SmartMeter[];
  meterReadings: MeterReading[];
  meterReadingRules: MeterReadingRule[];
  properties: Property[];
  isAdmin: () => boolean;
  activeSmartMeterTab: string;
  onTabChange: (tab: string) => void;
  onOpenModal: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item?: unknown) => void;
  onDelete: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', id: string) => void;
  onAddMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onBeforeOpenElectricityModal?: () => void;
  onBeforeOpenWaterModal?: () => void;
}

const SmartMeterManager: React.FC<SmartMeterManagerProps> = ({
  smartMeters,
  meterReadings,
  meterReadingRules,
  properties,
  isAdmin,
  activeSmartMeterTab,
  onTabChange,
  onOpenModal,
  onDelete,
  onAddMeterReading,
  onBeforeOpenElectricityModal,
  onBeforeOpenWaterModal
}) => {

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
  };

  return (
    <div>
      <div className="flex mb-4">
        <nav className="flex flex-col mr-4">
          <button
            onClick={() => handleTabChange('reading')}
            className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'reading' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            抄表记录
          </button>
          {featureFlags.electricityMeterManagement && (
            <button
              onClick={() => handleTabChange('electricity')}
              className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'electricity' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              电表管理
            </button>
          )}
          {featureFlags.waterMeterManagement && (
            <button
              onClick={() => handleTabChange('water')}
              className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'water' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              水表管理
            </button>
          )}
          {featureFlags.autoMeterReading && (
            <button
              onClick={() => handleTabChange('rules')}
              className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'rules' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              自动抄表
            </button>
          )}
          {featureFlags.remoteMeterReading && (
            <button
              onClick={() => handleTabChange('remote')}
              className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'remote' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              远程抄表
            </button>
          )}
          <button
            onClick={() => handleTabChange('manual')}
            className={`px-4 py-2 border-l-2 font-medium text-sm mb-2 ${activeSmartMeterTab === 'manual' ? 'border-blue-900 text-blue-900 bg-blue-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            人工抄表
          </button>
        </nav>
        <div className="flex-1">
          {featureFlags.electricityMeterManagement && activeSmartMeterTab === 'electricity' && (
            <ElectricityMeterList
              smartMeters={smartMeters}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={onOpenModal}
              onDelete={onDelete}
              onBeforeOpenModal={onBeforeOpenElectricityModal}
            />
          )}
          {featureFlags.waterMeterManagement && activeSmartMeterTab === 'water' && (
            <WaterMeterList
              smartMeters={smartMeters}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={onOpenModal}
              onDelete={onDelete}
              onBeforeOpenModal={onBeforeOpenWaterModal}
            />
          )}
          {featureFlags.autoMeterReading && activeSmartMeterTab === 'rules' && (
            <MeterReadingRules
              meterReadingRules={meterReadingRules}
              smartMeters={smartMeters}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={onOpenModal}
              onDelete={onDelete}
            />
          )}
          {activeSmartMeterTab === 'reading' && (
            <MeterReadingList
              meterReadings={meterReadings}
              properties={properties}
              isAdmin={isAdmin}
              onOpenModal={onOpenModal}
              onDelete={onDelete}
            />
          )}
          {featureFlags.remoteMeterReading && activeSmartMeterTab === 'remote' && (
            <RemoteMeterReading
              smartMeters={smartMeters}
              meterReadings={meterReadings}
              properties={properties}
              isAdmin={isAdmin}
              onAddMeterReading={onAddMeterReading}
            />
          )}
          {activeSmartMeterTab === 'manual' && (
            <ManualMeterReading
              onOpenModal={onOpenModal}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartMeterManager;
