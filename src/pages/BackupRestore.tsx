import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { Download, Upload, RefreshCw, FileJson, AlertCircle, Clock, FolderOpen, Play, Pause, Trash2, HardDrive } from 'lucide-react';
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
                       'utilityBills', 'rentReceipts', 'contractTemplates', 'smartMeters', 'landlords',
                       'meterReadings', 'meterReadingRules'];
  arrayFields.forEach(field => {
    if (data[field] && !Array.isArray(data[field])) {
      errors.push(`${field} 数据格式错误`);
    }
  });

  // 验证activeSmartMeterTab
  if (data.activeSmartMeterTab && typeof data.activeSmartMeterTab !== 'string') {
    errors.push('activeSmartMeterTab 必须是字符串');
  }

  // 验证meterOrder
  if (data.meterOrder && !Array.isArray(data.meterOrder)) {
    errors.push('meterOrder 必须是数组');
  }

  // 验证isActivated
  if (data.isActivated !== undefined && typeof data.isActivated !== 'boolean') {
    errors.push('isActivated 必须是布尔值');
  }

  // 验证user
  if (data.user !== undefined && typeof data.user !== 'object') {
    errors.push('user 必须是对象');
  }

  // 验证isAuthenticated
  if (data.isAuthenticated !== undefined && typeof data.isAuthenticated !== 'boolean') {
    errors.push('isAuthenticated 必须是布尔值');
  }

  return { valid: errors.length === 0, errors };
};

const BackupRestore: React.FC = () => {
  const { setUsers: setAuthUsers, setIsActivated, isAdmin } = useAuthStore();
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
    setMeterReadingRules,
    setActiveSmartMeterTab,
    setMeterOrder
  } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [appVersion, setAppVersion] = useState('1.2.0');

  // 自动备份配置
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const [backupCycle, setBackupCycle] = useState<'daily' | 'weekly' | 'monthly' | 'hourly'>('daily');
  const [backupDirectory, setBackupDirectory] = useState('');
  const [lastBackupTime, setLastBackupTime] = useState<string>('');
  const [nextBackupTime, setNextBackupTime] = useState<string>('');
  const [backupStatus, setBackupStatus] = useState<'idle' | 'backing'>('idle');
  const [backupFiles, setBackupFiles] = useState<Array<{ filename: string; filePath: string; size: number; mtime: string }>>([]);
  const [backupMessage, setBackupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if ((window as any).electronDB?.getVersion) {
      (window as any).electronDB.getVersion().then((v: string) => {
        if (v) setAppVersion(v);
      }).catch(() => {});
    }
  }, []);

  // 加载自动备份配置
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await Promise.all([
          (window as any).electronDB?.getSetting('autoBackupEnabled'),
          (window as any).electronDB?.getSetting('autoBackupCycle'),
          (window as any).electronDB?.getSetting('backupDirectory'),
          (window as any).electronDB?.getSetting('lastBackupTime')
        ]);
        if (settings[0] === 'true') setAutoBackupEnabled(true);
        if (settings[1]) setBackupCycle(settings[1] as any);
        if (settings[2]) setBackupDirectory(settings[2]);
        if (settings[3]) setLastBackupTime(settings[3]);
      } catch (e) {
        console.error('[AutoBackup] Failed to load settings:', e);
      }
    };
    loadSettings();
  }, []);

  // 计算下次备份时间
  const calculateNextBackup = (lastTime: string, cycle: string): string => {
    if (!lastTime) return '';
    const last = new Date(lastTime);
    const next = new Date(last);
    switch (cycle) {
      case 'hourly': next.setHours(next.getHours() + 1); break;
      case 'daily': next.setDate(next.getDate() + 1); break;
      case 'weekly': next.setDate(next.getDate() + 7); break;
      case 'monthly': next.setMonth(next.getMonth() + 1); break;
    }
    return next.toISOString();
  };

  // 更新下次备份时间显示
  useEffect(() => {
    if (autoBackupEnabled && backupDirectory) {
      const base = lastBackupTime || new Date().toISOString();
      setNextBackupTime(calculateNextBackup(base, backupCycle));
    } else {
      setNextBackupTime('');
    }
  }, [autoBackupEnabled, backupCycle, lastBackupTime, backupDirectory]);

  // 执行自动备份
  const performAutoBackup = async () => {
    if (!backupDirectory) return;
    setBackupStatus('backing');
    try {
      const dataToExport = await dbService.exportAll();
      const localStorageData = localStorage.getItem('app-storage');
      let appState: any = {};
      if (localStorageData) {
        try {
          const parsed = JSON.parse(localStorageData);
          appState = parsed?.state || {};
        } catch (e) {}
      }
      const backupData = {
        version: appVersion,
        exportDate: new Date().toISOString(),
        data: {
          ...dataToExport,
          activeSmartMeterTab: appState.activeSmartMeterTab || 'reading',
          meterOrder: appState.meterOrder || [],
          isActivated: appState.isActivated ?? true,
          user: appState.user || null,
          isAuthenticated: appState.isAuthenticated ?? false,
        },
      };
      const now = new Date();
      const filename = `rental-backup-auto-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}.json`;
      const content = JSON.stringify(backupData, null, 2);

      const result = await (window as any).electronDB.writeBackupFile(backupDirectory, filename, content);
      if (result?.success) {
        const nowStr = now.toISOString();
        setLastBackupTime(nowStr);
        await (window as any).electronDB.setSetting('lastBackupTime', nowStr);
        setBackupMessage({ type: 'success', text: `自动备份成功：${filename}` });
        setTimeout(() => setBackupMessage(null), 4000);
        // 刷新文件列表
        refreshBackupFiles();
      } else {
        throw new Error(result?.error || '写入文件失败');
      }
    } catch (err: any) {
      console.error('[AutoBackup] Failed:', err);
      setBackupMessage({ type: 'error', text: `自动备份失败：${err.message || err}` });
      setTimeout(() => setBackupMessage(null), 5000);
    } finally {
      setBackupStatus('idle');
    }
  };

  // 刷新备份文件列表
  const refreshBackupFiles = async () => {
    if (!backupDirectory) {
      setBackupFiles([]);
      return;
    }
    try {
      const result = await (window as any).electronDB.listBackupFiles(backupDirectory);
      if (result?.success) {
        setBackupFiles(result.files || []);
      }
    } catch (e) {
      console.error('[AutoBackup] listFiles failed:', e);
    }
  };

  // 当目录变化时刷新文件列表
  useEffect(() => {
    if (backupDirectory) {
      refreshBackupFiles();
    }
  }, [backupDirectory]);

  // 定时检查是否需要自动备份
  useEffect(() => {
    if (!autoBackupEnabled || !backupDirectory) return;

    const checkAndBackup = async () => {
      const now = new Date();
      let shouldBackup = false;

      if (!lastBackupTime) {
        shouldBackup = true;
      } else {
        const last = new Date(lastBackupTime);
        const diff = now.getTime() - last.getTime();
        const thresholds: Record<string, number> = {
          hourly: 60 * 60 * 1000,
          daily: 24 * 60 * 60 * 1000,
          weekly: 7 * 24 * 60 * 60 * 1000,
          monthly: 30 * 24 * 60 * 60 * 1000,
        };
        if (diff >= (thresholds[backupCycle] || thresholds.daily)) {
          shouldBackup = true;
        }
      }

      if (shouldBackup && backupStatus === 'idle') {
        await performAutoBackup();
      }
    };

    // 每 60 秒检查一次
    const interval = setInterval(checkAndBackup, 60 * 1000);
    return () => clearInterval(interval);
  }, [autoBackupEnabled, backupDirectory, backupCycle, lastBackupTime, backupStatus]);

  // 选择备份目录
  const handleSelectDirectory = async () => {
    try {
      const result = await (window as any).electronDB.selectDirectory();
      if (result?.success && result.directory) {
        setBackupDirectory(result.directory);
        await (window as any).electronDB.setSetting('backupDirectory', result.directory);
      }
    } catch (e) {
      console.error('[AutoBackup] selectDirectory failed:', e);
    }
  };

  // 切换自动备份开关
  const handleToggleAutoBackup = async () => {
    if (!autoBackupEnabled && !backupDirectory) {
      setBackupMessage({ type: 'error', text: '请先选择备份目录' });
      setTimeout(() => setBackupMessage(null), 3000);
      return;
    }
    const newVal = !autoBackupEnabled;
    setAutoBackupEnabled(newVal);
    try {
      await (window as any).electronDB.setSetting('autoBackupEnabled', newVal ? 'true' : 'false');
      if (newVal) {
        setBackupMessage({ type: 'success', text: '自动备份已开启' });
        setTimeout(() => setBackupMessage(null), 3000);
      }
    } catch (e) {
      console.error('[AutoBackup] setSetting failed:', e);
    }
  };

  // 切换备份周期
  const handleCycleChange = async (cycle: 'daily' | 'weekly' | 'monthly' | 'hourly') => {
    setBackupCycle(cycle);
    try {
      await (window as any).electronDB.setSetting('autoBackupCycle', cycle);
    } catch (e) {
      console.error('[AutoBackup] setSetting failed:', e);
    }
  };

  // 立即备份
  const handleBackupNow = async () => {
    if (!backupDirectory) {
      setBackupMessage({ type: 'error', text: '请先选择备份目录' });
      setTimeout(() => setBackupMessage(null), 3000);
      return;
    }
    await performAutoBackup();
  };

  // 删除备份文件
  const handleDeleteBackup = async (filePath: string, filename: string) => {
    if (!window.confirm(`确定要删除备份文件 ${filename} 吗？`)) return;
    try {
      await (window as any).electronDB.deleteBackupFile(filePath);
      refreshBackupFiles();
    } catch (e) {
      console.error('[AutoBackup] delete failed:', e);
    }
  };

  const handleExport = async () => {
    try {
      const dataToExport = await dbService.exportAll();

      // 从localStorage获取完整的appStore状态（包括activeSmartMeterTab、meterOrder等）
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
        version: appVersion,
        exportDate: new Date().toISOString(),
        data: {
          ...dataToExport,
          activeSmartMeterTab: appState.activeSmartMeterTab || 'reading',
          meterOrder: appState.meterOrder || [],
          isActivated: appState.isActivated ?? true,
          user: appState.user || null,
          isAuthenticated: appState.isAuthenticated ?? false,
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

        // 保护当前登录用户的会话 - 先记录当前用户
        const { user: currentUser } = useAuthStore.getState();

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
        if (data.activeSmartMeterTab) setActiveSmartMeterTab(data.activeSmartMeterTab);
        if (data.meterOrder) setMeterOrder(data.meterOrder);
        if (data.isActivated !== undefined) setIsActivated(data.isActivated);

        console.log('[Import] Force saving to database...');
        const success = await forceSaveToDatabase();

        // 恢复当前登录用户会话 - 在更新完 users 后刷新 session
        if (currentUser) {
          const { users: newUsers, setUsers: _setUsers, login: _login } = useAuthStore.getState();
          // 检查当前登录用户是否仍存在于新的 users 中
          const updatedCurrentUser = newUsers.find((u: any) => u.id === currentUser.id);
          if (updatedCurrentUser) {
            // 使用新数据刷新 session 中用户信息，但不包含密码
            useAuthStore.setState({
              user: { ...updatedCurrentUser, password: '' },
              isAuthenticated: true
            });
          } else {
            // 当前登录用户不在导入数据中，保持登录状态但提示
            console.warn('[Import] 当前登录用户不存在于导入数据中，会话保持不变');
          }
        }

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
        setActiveSmartMeterTab('reading');
        setMeterOrder([]);
        setIsActivated(false);

        await forceSaveToDatabase();
        
        setMessage({ type: 'success', text: '数据重置成功！' });
        setTimeout(() => setMessage(null), 3000);
      } catch {
        setMessage({ type: 'error', text: '数据重置失败！' });
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  const admin = isAdmin();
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

  const formatTime = (iso: string): string => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('zh-CN');
    } catch {
      return iso;
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const cycleLabel: Record<string, string> = {
    hourly: '每小时',
    daily: '每天',
    weekly: '每周',
    monthly: '每月',
  };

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

        {/* 自动备份配置区 */}
        <div className="mb-6 border-2 border-blue-200 rounded-lg p-5 bg-blue-50/40">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Clock className="h-6 w-6 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">自动备份</h3>
            </div>
            <button
              onClick={handleToggleAutoBackup}
              className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                autoBackupEnabled
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {autoBackupEnabled ? (
                <><Pause size={16} className="mr-1" />已开启</>
              ) : (
                <><Play size={16} className="mr-1" />已关闭</>
              )}
            </button>
          </div>

          {backupMessage && (
            <div className={`mb-4 p-3 rounded-md text-sm ${
              backupMessage.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {backupMessage.text}
            </div>
          )}

          <div className="space-y-4">
            {/* 备份周期选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备份周期
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['hourly', 'daily', 'weekly', 'monthly'] as const).map((cycle) => (
                  <button
                    key={cycle}
                    onClick={() => handleCycleChange(cycle)}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                      backupCycle === cycle
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                    }`}
                  >
                    {cycleLabel[cycle]}
                  </button>
                ))}
              </div>
            </div>

            {/* 备份目录选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备份目录
              </label>
              <div className="flex gap-2">
                <div className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700 truncate">
                  {backupDirectory || '未选择目录'}
                </div>
                <button
                  onClick={handleSelectDirectory}
                  className="flex items-center px-4 py-2 bg-gray-700 text-white text-sm rounded-md hover:bg-gray-800 transition-colors"
                >
                  <FolderOpen size={16} className="mr-1.5" />
                  选择目录
                </button>
              </div>
            </div>

            {/* 立即备份按钮 */}
            <div className="flex gap-2">
              <button
                onClick={handleBackupNow}
                disabled={backupStatus === 'backing' || !backupDirectory}
                className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {backupStatus === 'backing' ? (
                  <><RefreshCw size={16} className="mr-2 animate-spin" />备份中...</>
                ) : (
                  <><HardDrive size={16} className="mr-2" />立即备份</>
                )}
              </button>
            </div>

            {/* 状态信息 */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-white rounded-md border border-gray-200">
                <div className="text-gray-500 text-xs mb-1">上次备份时间</div>
                <div className="text-gray-900 font-medium">{formatTime(lastBackupTime)}</div>
              </div>
              <div className="p-3 bg-white rounded-md border border-gray-200">
                <div className="text-gray-500 text-xs mb-1">下次备份时间</div>
                <div className="text-gray-900 font-medium">
                  {autoBackupEnabled && nextBackupTime ? formatTime(nextBackupTime) : '—'}
                </div>
              </div>
            </div>

            {/* 备份文件列表 */}
            {backupFiles.length > 0 && (
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  备份文件 ({backupFiles.length})
                </label>
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-md bg-white">
                  {backupFiles.map((file) => (
                    <div
                      key={file.filePath}
                      className="flex items-center justify-between px-3 py-2 border-b border-gray-100 last:border-b-0 text-sm hover:bg-gray-50"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-gray-900 truncate">{file.filename}</div>
                        <div className="text-xs text-gray-500">
                          {formatTime(file.mtime)} · {formatSize(file.size)}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteBackup(file.filePath, file.filename)}
                        className="ml-2 p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                        title="删除此备份"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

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
            <li>• 导出的数据包括：用户、房源、租户、合同、租金记录、设备、维护记录、水电费账单、房租缴费单、合同模板、智能表具、抄表记录、抄表规则、房东、费用设置、账单生成规则、抄表排序顺序、智能表 tab 页签、激活状态等所有业务数据和系统数据</li>
            <li>• 导入功能会覆盖现有数据，请确认后再操作</li>
            <li>• 重置操作不可恢复，建议操作前先导出备份</li>
            <li>• 备份文件版本：{appVersion}（包含完整应用状态）</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackupRestore;
