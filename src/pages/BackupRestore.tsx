import React, { useState, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { Download, Upload, RefreshCw, FileJson, AlertCircle } from 'lucide-react';

const APP_VERSION = '1.3.0';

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
                       'utilityBills', 'rentReceipts', 'contractTemplates', 'smartMeters', 'landlords',
                       'meterReadings', 'meterReadingRules'];
  arrayFields.forEach(field => {
    if (data[field] && !Array.isArray(data[field])) {
      errors.push(`${field} 数据格式错误`);
    }
  });

  if (data.activeSmartMeterTab && typeof data.activeSmartMeterTab !== 'string') {
    errors.push('activeSmartMeterTab 必须是字符串');
  }

  if (data.meterOrder && !Array.isArray(data.meterOrder)) {
    errors.push('meterOrder 必须是数组');
  }

  if (data.user !== undefined && typeof data.user !== 'object') {
    errors.push('user 必须是对象');
  }

  if (data.isAuthenticated !== undefined && typeof data.isAuthenticated !== 'boolean') {
    errors.push('isAuthenticated 必须是布尔值');
  }

  return { valid: errors.length === 0, errors };
};

const BackupRestore: React.FC = () => {
  const authStore = useAuthStore();
  const appStore = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = async () => {
    try {
      const state = useAppStore.getState();
      const authState = useAuthStore.getState();

      const localStorageData = localStorage.getItem('app-storage');
      let appState: any = {};
      if (localStorageData) {
        try {
          const parsed = JSON.parse(localStorageData);
          appState = parsed?.state || {};
        } catch (e) {
          console.error('[Export] Failed to parse localStorage:', e);
        }
      }

      const backupData = {
        version: APP_VERSION,
        exportDate: new Date().toISOString(),
        data: {
          properties: state.properties || [],
          tenants: state.tenants || [],
          contracts: state.contracts || [],
          landlords: state.landlords || [],
          equipment: state.equipment || [],
          maintenanceRecords: state.maintenanceRecords || [],
          utilityBills: state.utilityBills || [],
          rentReceipts: state.rentReceipts || [],
          contractTemplates: state.contractTemplates || [],
          smartMeters: state.smartMeters || [],
          meterReadings: state.meterReadings || [],
          meterReadingRules: state.meterReadingRules || [],
          feeSettings: state.feeSettings || [],
          billGenerationRules: state.billGenerationRules || [],
          rentRecords: state.rentRecords || [],
          users: authState.users || [],
          activeSmartMeterTab: appState.activeSmartMeterTab || 'reading',
          meterOrder: appState.meterOrder || [],
          user: authState.user || null,
          isAuthenticated: authState.isAuthenticated ?? false,
        },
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

        const { user: currentUser } = useAuthStore.getState();

        if (data.properties) appStore.setProperties(data.properties);
        if (data.tenants) appStore.setTenants(data.tenants);
        if (data.contracts) appStore.setContracts(data.contracts);
        if (data.rentRecords) appStore.setRentRecords(data.rentRecords);
        if (data.equipment) appStore.setEquipment(data.equipment);
        if (data.maintenanceRecords) appStore.setMaintenanceRecords(data.maintenanceRecords);
        if (data.utilityBills) appStore.setUtilityBills(data.utilityBills);
        if (data.rentReceipts) appStore.setRentReceipts(data.rentReceipts);
        if (data.contractTemplates) appStore.setContractTemplates(data.contractTemplates);
        if (data.smartMeters) appStore.setSmartMeters(data.smartMeters);
        if (data.landlords) appStore.setLandlords(data.landlords);
        if (data.feeSettings) appStore.setFeeSettings(data.feeSettings);
        if (data.billGenerationRules) appStore.setBillGenerationRules(data.billGenerationRules);
        if (data.meterReadings) appStore.setMeterReadings(data.meterReadings);
        if (data.meterReadingRules) appStore.setMeterReadingRules(data.meterReadingRules);
        if (data.activeSmartMeterTab) appStore.setActiveSmartMeterTab(data.activeSmartMeterTab);
        if (data.meterOrder) appStore.setMeterOrder(data.meterOrder);
        if (data.users) authStore.setUsers(data.users);

        console.log('[Import] Data applied to stores');
        setMessage({ type: 'success', text: '数据导入成功！' });

        if (currentUser) {
          const { users: newUsers } = useAuthStore.getState();
          const updatedCurrentUser = newUsers.find((u: any) => u.id === currentUser.id);
          if (updatedCurrentUser) {
            useAuthStore.setState({
              user: { ...updatedCurrentUser, password: '' },
              isAuthenticated: true
            });
          }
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

  const handleReset = () => {
    if (window.confirm('确定要重置所有数据吗？此操作不可恢复！')) {
      appStore.setProperties([]);
      appStore.setTenants([]);
      appStore.setContracts([]);
      appStore.setRentRecords([]);
      appStore.setEquipment([]);
      appStore.setMaintenanceRecords([]);
      appStore.setUtilityBills([]);
      appStore.setRentReceipts([]);
      appStore.setContractTemplates([]);
      appStore.setSmartMeters([]);
      appStore.setLandlords([]);
      appStore.setFeeSettings([]);
      appStore.setBillGenerationRules([]);
      appStore.setMeterReadings([]);
      appStore.setMeterReadingRules([]);
      appStore.setActiveSmartMeterTab('reading');
      appStore.setMeterOrder([]);
      localStorage.removeItem('app-storage');

      setMessage({ type: 'success', text: '数据重置成功！' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const admin = authStore.isAdmin();
  if (!admin) {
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
    <div className="p-6 max-w-3xl mx-auto">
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
            <li>导出的数据包括：用户、房源、租户、合同、租金记录、设备、维护记录、水电费账单、房租缴费单、合同模板、智能表具、抄表记录、抄表规则、房东、费用设置、账单生成规则、抄表排序顺序、智能表 tab 页签等所有业务数据和系统数据</li>
            <li>导入功能会覆盖现有数据，请确认后再操作</li>
            <li>重置操作不可恢复，建议操作前先导出备份</li>
            <li>备份文件版本：{APP_VERSION}（包含完整应用状态）</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;
