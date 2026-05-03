import React, { useState, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { Download, Upload, RefreshCw, FileJson, AlertCircle } from 'lucide-react';
import { dbService } from '../services/dbService';

// 数据校验函数
const validateImportData = (data: any): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // 校验 users
  if (data.users && !Array.isArray(data.users)) {
    errors.push('用户数据格式错误');
  } else if (data.users) {
    data.users.forEach((user: any, i: number) => {
      if (!user.id || !user.username) {
        errors.push(`用户数据[${i}]缺少必要字段`);
      }
    });
  }

  // 校验 properties
  if (data.properties && !Array.isArray(data.properties)) {
    errors.push('房源数据格式错误');
  }

  // 校验 contracts
  if (data.contracts && !Array.isArray(data.contracts)) {
    errors.push('合同数据格式错误');
  }

  // 通用校验：所有数组字段必须是数组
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
  const { users, setUsers: setAuthUsers, isAdmin } = useAuthStore();
  const { 
    properties, 
    tenants, 
    contracts, 
    rentRecords, 
    equipment, 
    maintenanceRecords, 
    utilityBills, 
    rentReceipts,
    contractTemplates,
    smartMeters,
    landlords,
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
    setLandlords
  } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    try {
      let dataToExport;
      
      if (window.electronDB) {
        dataToExport = await dbService.exportAll();
      } else {
        dataToExport = {
          properties,
          tenants,
          contracts,
          rentRecords,
          equipment,
          maintenanceRecords,
          utilityBills,
          rentReceipts,
          contractTemplates,
          smartMeters,
          landlords,
        };
      }
      
      const backupData = {
        version: '1.2',
        exportDate: new Date().toISOString(),
        data: dataToExport,
      };

      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rental-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage({ type: 'success', text: '数据导出成功！' });
      setTimeout(() => setMessage(null), 3000);
    } catch {
      setMessage({ type: 'error', text: '数据导出失败！' });
      setTimeout(() => setMessage(null), 3000);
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

        // 数据校验
        const validation = validateImportData(data);
        if (!validation.valid) {
          setMessage({ type: 'error', text: `数据校验失败：${validation.errors.join('; ')}` });
          setTimeout(() => setMessage(null), 5000);
          setIsImporting(false);
          return;
        }

        // 导入前确认
        if (!window.confirm('导入将覆盖当前所有数据，确定要继续吗？建议先导出当前数据作为备份。')) {
          setIsImporting(false);
          return;
        }

        if (window.electronDB) {
          await dbService.importAll(data);
        }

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

        setMessage({ type: 'success', text: '数据导入成功！' });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: '无效的备份文件格式！' });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch {
      setMessage({ type: 'error', text: '数据导入失败，请检查文件格式！' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('确定要重置所有数据吗？此操作不可恢复！')) {
      try {
        if (window.electronDB) {
          const emptyData = {
            properties: [],
            tenants: [],
            contracts: [],
            rentRecords: [],
            equipment: [],
            maintenanceRecords: [],
            utilityBills: [],
            rentReceipts: [],
            contractTemplates: [],
            smartMeters: [],
            landlords: [],
            meterReadings: [],
            meterReadingRules: [],
            feeSettings: [],
            billGenerationRules: [],
          };
          await dbService.importAll(emptyData);
        }

        // 重置用户，只保留默认管理员
        setAuthUsers(useAuthStore.getState().users.filter(u => u.id === '1'));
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

        setMessage({ type: 'success', text: '数据重置成功！' });
        setTimeout(() => setMessage(null), 3000);
      } catch {
        setMessage({ type: 'error', text: '数据重置失败！' });
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">备份恢复</h1>
        <p className="text-gray-600 mt-1">导出和导入系统数据，确保数据安全</p>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center">
            {message.type === 'success' ? (
              <FileJson size={20} className="mr-2" />
            ) : (
              <AlertCircle size={20} className="mr-2" />
            )}
            <span>{message.text}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Download size={32} className="text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">导出数据</h3>
              <p className="text-gray-600 text-sm">将所有数据导出为 JSON 文件</p>
            </div>
          </div>
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Download size={18} className="mr-2" />
            导出备份
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Upload size={32} className="text-green-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">导入数据</h3>
              <p className="text-gray-600 text-sm">从 JSON 文件导入数据</p>
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            onChange={handleFileChange}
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
                导入备份
              </>
            )}
          </button>
        </div>

        {isAdmin() && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <RefreshCw size={32} className="text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">重置数据</h3>
                <p className="text-gray-600 text-sm">清空所有数据，恢复初始状态</p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              <RefreshCw size={18} className="mr-2" />
              重置数据
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">数据统计</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{users.length}</div>
            <div className="text-sm text-gray-600">用户</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{landlords.length}</div>
            <div className="text-sm text-gray-600">房东</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{properties.length}</div>
            <div className="text-sm text-gray-600">房号</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{tenants.length}</div>
            <div className="text-sm text-gray-600">租户</div>
          </div>
          <div className="text-center p-4 bg-pink-50 rounded-lg">
            <div className="text-2xl font-bold text-pink-600">{contracts.length}</div>
            <div className="text-sm text-gray-600">合同</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;