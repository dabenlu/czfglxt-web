import React, { useState, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { Download, Upload, RefreshCw, FileJson, AlertCircle } from 'lucide-react';
import { dbService } from '../services/dbService';
import { forceSaveToDatabase } from '../hooks/useDatabase';

const validateImportData = (data: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (data.users && !Array.isArray(data.users)) {
    errors.push('用户数据格式错误');
  } else if (data.users) {
    data.users.forEach((user: any, i: number) => {
      if (!user.id || !user.username) {
        errors.push(`用户数据[${i}]缺少必要字段`);
      }
    });
  }

  if (data.properties && !Array.isArray(data.properties)) {
    errors.push('房源数据格式错误');
  }

  if (data.contracts && !Array.isArray(data.contracts)) {
    errors.push('合同数据格式错误');
  }

  const arrayFields = ['tenants', 'rentRecords', 'equipment', 'maintenanceRecords',
                       'utilityBills', 'rentReceipts', 'contractTemplates', 'smartMeters', 'landlords'];
  arrayFields.forEach(field => {
    if (data[field] && !Array.isArray(data[field])) {
      errors.push(`${field} 数据格式错误`);
    }
  });

  return { valid: errors.length === 0, errors };
};

const BackupRestore: React.FC = () => {
  const { setUsers: setAuthUsers, isAdmin } = useAuthStore();
  const { 
    setProperties, 
    setTenants, 
    setContracts, 
    setRentRecords, 
    setEquipment, 
    setMaintenanceRecords, 
    setUtilityBills, 
    setRentReceipts,
    setContractTemplates,
    setSmartMeters,
    setLandlords,
    setFeeSettings,
    setBillGenerationRules,
    setMeterReadings,
    setMeterReadingRules
  } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    try {
      const dataToExport = await dbService.exportAll();
      
      const backupData = {
        version: '1.2',
        exportDate: new Date().toISOString(),
        data: dataToExport,
      };
      
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rental-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setMessage({ type: 'success', text: '数据导出成功！' });
      setTimeout(() => setMessage(null), 3000);
    } catch {
      setMessage({ type: 'error', text: '数据导出失败！' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleExportClick = () => {
    if (window.confirm('确定要导出所有数据吗？')) {
      handleExport();
    }
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImport(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImport = async (file: File) => {
    setIsImporting(true);
    setMessage(null);

    try {
      const content = await file.text();
      const backupData = JSON.parse(content);

      if (backupData.version && backupData.data) {
        const { data } = backupData;

        const validation = validateImportData(data);
        if (!validation.valid) {
          setMessage({ type: 'error', text: `数据校验失败：${validation.errors.join('; ')}` });
          setTimeout(() => setMessage(null), 5000);
          setIsImporting(false);
          return;
        }

        if (!window.confirm('导入将覆盖当前所有数据，确定要继续吗？建议先导出当前数据作为备份。')) {
          setIsImporting(false);
          return;
        }

        console.log('[Import] Setting data to stores...');
        
        if (data.users) setAuthUsers(data.users);
        if (data.properties) setProperties(data.properties);
        if (data.tenants) setTenants(data.tenants);
        if (data.contracts) setContracts(data.contracts);
        if (data.rentRecords) setRentRecords(data.rentRecords);
        if (data.equipment) setEquipment(data.equipment);
        if (data.maintenanceRecords) setMaintenanceRecords(data.maintenanceRecords);
        if (data.utilityBills) setUtilityBills(data.utilityBills);
        if (data.rentReceipts) setRentReceipts(data.rentReceipts);
        if (data.contractTemplates) setContractTemplates(data.contractTemplates);
        if (data.smartMeters) setSmartMeters(data.smartMeters);
        if (data.landlords) setLandlords(data.landlords);
        if (data.feeSettings) setFeeSettings(data.feeSettings);
        if (data.billGenerationRules) setBillGenerationRules(data.billGenerationRules);
        if (data.meterReadings) setMeterReadings(data.meterReadings);
        if (data.meterReadingRules) setMeterReadingRules(data.meterReadingRules);

        console.log('[Import] Force saving to database...');
        const success = await forceSaveToDatabase();
        
        if (success) {
          console.log('[Import] Save complete');
          setMessage({ type: 'success', text: '数据导入成功！' });
        } else {
          setMessage({ type: 'error', text: '数据保存失败！' });
        }
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: '无效的备份文件格式！' });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (err) {
      console.error('[Import] Error:', err);
      setMessage({ type: 'error', text: '数据导入失败，请检查文件格式！' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('确定要重置所有数据吗？此操作不可恢复！')) {
      try {
        setProperties([]);
        setTenants([]);
        setContracts([]);
        setRentRecords([]);
        setEquipment([]);
        setMaintenanceRecords([]);
        setUtilityBills([]);
        setRentReceipts([]);
        setContractTemplates([]);
        setSmartMeters([]);
        setLandlords([]);
        setFeeSettings([]);
        setBillGenerationRules([]);
        setMeterReadings([]);
        setMeterReadingRules([]);
        
        await forceSaveToDatabase();
        
        setMessage({ type: 'success', text: '数据重置成功！' });
        setTimeout(() => setMessage(null), 3000);
      } catch {
        setMessage({ type: 'error', text: '数据重置失败！' });
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">权限不足</h3>
          <p className="mt-1 text-sm text-gray-500">只有管理员才能访问此功能</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center mb-6">
          <FileJson className="h-8 w-8 text-blue-500 mr-3" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">数据备份与恢复</h2>
            <p className="text-sm text-gray-500">导出、导入或重置系统数据</p>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-md ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="space-y-4">
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">导出数据</h3>
            <p className="text-sm text-gray-500 mb-4">
              将所有系统数据导出为 JSON 文件，便于备份和迁移。
            </p>
            <button
              onClick={handleExportClick}
              className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Download size={18} className="mr-2" />
              导出所有数据
            </button>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">导入数据</h3>
            <p className="text-sm text-gray-500 mb-4">
              从之前导出的 JSON 文件导入数据，将覆盖当前所有数据。
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={handleImportClick}
              disabled={isImporting}
              className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isImporting ? (
                <>
                  <RefreshCw size={18} className="mr-2 animate-spin" />
                  导入中...
                </>
              ) : (
                <>
                  <Upload size={18} className="mr-2" />
                  导入数据
                </>
              )}
            </button>
          </div>

          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h3 className="text-lg font-medium text-red-900 mb-2">重置数据</h3>
            <p className="text-sm text-red-700 mb-4">
              清空所有系统数据，此操作不可恢复，请谨慎操作！
            </p>
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              <RefreshCw size={18} className="mr-2" />
              重置所有数据
            </button>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm font-medium text-gray-900 mb-2">数据说明</h4>
          <ul className="text-sm text-gray-500 space-y-1">
            <li>• 导出的数据包括：用户、房源、租户、合同、租金记录等所有业务数据</li>
            <li>• 导入功能会覆盖现有数据，请确认后再操作</li>
            <li>• 重置操作不可恢复，建议操作前先导出备份</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;
