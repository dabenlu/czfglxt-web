import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Zap, Droplets, RefreshCw, Check, X, AlertCircle, GripVertical, Play } from 'lucide-react';
import { SmartMeter, Property, MeterReading } from '../../../types';
import { AdapterFactory } from '../../../utils/protocolAdapters';
import { useAppStore } from '../../../store/appStore';

interface RemoteMeterReadingProps {
  smartMeters: SmartMeter[];
  meterReadings: MeterReading[];
  properties: Property[];
  onAddMeterReading: (reading: Omit<MeterReading, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const RemoteMeterReading: React.FC<RemoteMeterReadingProps> = ({
  smartMeters,
  meterReadings,
  properties,
  onAddMeterReading
}) => {
  const { meterOrder: storeMeterOrder, setMeterOrder } = useAppStore();
  const [status, setStatus] = useState<Record<string, 'idle' | 'reading' | 'success' | 'error'>>({});
  const [readingValue, setReadingValue] = useState<Record<string, number>>({});
  const [errorMessage, setErrorMessage] = useState<Record<string, string>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [isBatchReading, setIsBatchReading] = useState(false);
  const [batchIndex, setBatchIndex] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);
  const timeoutIdsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const isMountedRef = useRef(true);
  const batchCancelledRef = useRef(false);

  // 抄表间隔（毫秒），默认为 1500ms，可在 UI 中调整
  const [readingInterval, setReadingInterval] = useState<number>(1500);
  const [isEditingInterval, setIsEditingInterval] = useState(false);
  const [tempInterval, setTempInterval] = useState<string>('1500');

  useEffect(() => {
    isMountedRef.current = true;

    // 预热连接：在组件加载时提前建立与网关的连接
    const warmupGateways = async () => {
      const gateways = new Set<string>();
      smartMeters.forEach(m => {
        if (m.ipAddress && m.port) {
          gateways.add(`${m.ipAddress}:${m.port}`);
        }
      });

      for (const addr of gateways) {
        const [host, port] = addr.split(':');
        try {
          if (typeof window !== 'undefined' && (window as any).electronDB?.warmupConnection) {
            await (window as any).electronDB.warmupConnection(host, parseInt(port));
          }
        } catch (err) {
          console.log('连接预热失败:', addr);
        }
      }
    };

    warmupGateways();

    return () => {
      isMountedRef.current = false;
      timeoutIdsRef.current.forEach(t => clearTimeout(t));
      timeoutIdsRef.current.clear();
      batchCancelledRef.current = true;
    };
  }, [smartMeters]);

  useEffect(() => {
    if (smartMeters.length === 0) return;

    // 从 store 读取保存的排序，与当前 smartMeters 数据同步
    const currentOrder = storeMeterOrder || [];
    const meterIds = smartMeters.map(m => m.id);

    if (currentOrder.length === 0) {
      // 没有保存的排序，直接使用默认顺序
      setMeterOrder(meterIds);
    } else {
      // 已有保存的排序：保留现有顺序，添加新增的表具，移除已删除的表具
      const idsSet = new Set(meterIds);
      const existing = currentOrder.filter(id => idsSet.has(id));
      const added = meterIds.filter(id => !existing.includes(id));
      const merged = [...existing, ...added];

      // 只有在顺序确实不同时才更新
      if (merged.length !== currentOrder.length ||
          merged.some((id, idx) => id !== currentOrder[idx])) {
        setMeterOrder(merged);
      }
    }
  }, [smartMeters, storeMeterOrder, setMeterOrder]);

  const scheduleReset = (meterId: string, delay: number) => {
    const existing = timeoutIdsRef.current.get(meterId);
    if (existing) clearTimeout(existing);
    const t = setTimeout(() => {
      if (isMountedRef.current) {
        setStatus(prev => ({ ...prev, [meterId]: 'idle' }));
      }
      timeoutIdsRef.current.delete(meterId);
    }, delay);
    timeoutIdsRef.current.set(meterId, t);
  };

  const handleDragStart = (e: React.DragEvent, meterId: string) => {
    setDraggedId(meterId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', meterId);
    if (tableRef.current) {
      tableRef.current.classList.add('dragging');
    }
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
    if (tableRef.current) {
      tableRef.current.classList.remove('dragging');
    }
  };

  const handleDragOver = (e: React.DragEvent, meterId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (meterId !== draggedId) {
      setDragOverId(meterId);
    }
  };

  const handleDragLeave = () => {
    setDragOverId(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain');

    if (sourceId && targetId && sourceId !== targetId) {
      const newOrder = [...(storeMeterOrder || [])];
      const sourceIndex = newOrder.indexOf(sourceId);
      const targetIndex = newOrder.indexOf(targetId);
      if (sourceIndex !== -1 && targetIndex !== -1) {
        newOrder.splice(sourceIndex, 1);
        newOrder.splice(targetIndex, 0, sourceId);
        // 直接保存到 store，会持久化到 SQLite
        setMeterOrder(newOrder);
      }
    }

    setDraggedId(null);
    setDragOverId(null);
  };

  const formatReadingDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const getLatestReading = (meterId: string) => {
    const readings = meterReadings.filter(r => r.meterId === meterId);
    if (readings.length === 0) return null;
    return readings.sort((a, b) =>
      new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime()
    )[0];
  };

  const handleRemoteReading = async (meter: SmartMeter) => {
    if (!isMountedRef.current) return;

    setStatus(prev => ({ ...prev, [meter.id]: 'reading' }));
    setErrorMessage(prev => ({ ...prev, [meter.id]: '' }));

    try {
      const adapter = AdapterFactory.getAdapter(meter.protocol);
      const result = await adapter.readMeter(meter);

      if (!isMountedRef.current) return;

      if (result.success) {
        setReadingValue(prev => ({ ...prev, [meter.id]: result.value }));
        setStatus(prev => ({ ...prev, [meter.id]: 'success' }));

        onAddMeterReading({
          meterId: meter.id,
          meterNumber: meter.meterNumber,
          meterType: meter.meterType,
          propertyId: meter.propertyId,
          rawValue: result.rawValue,
          rawData: result.rawData,
          readingDate: result.timestamp,
          readingType: 'remote'
        });

        scheduleReset(meter.id, 3000);
      } else {
        setStatus(prev => ({ ...prev, [meter.id]: 'error' }));
        setErrorMessage(prev => ({ ...prev, [meter.id]: result.error || '读取失败' }));
        scheduleReset(meter.id, 5000);
      }
    } catch (error) {
      if (!isMountedRef.current) return;
      setStatus(prev => ({ ...prev, [meter.id]: 'error' }));
      setErrorMessage(prev => ({
        ...prev,
        [meter.id]: error instanceof Error ? error.message : '未知错误'
      }));
      scheduleReset(meter.id, 5000);
    }
  };

  const sortedMeters = useMemo(() => {
    const order = storeMeterOrder && storeMeterOrder.length > 0 ? storeMeterOrder : smartMeters.map(m => m.id);
    return order
      .map(id => smartMeters.find(m => m.id === id))
      .filter((m): m is SmartMeter => m !== undefined);
  }, [storeMeterOrder, smartMeters]);

  const handleBatchReading = async () => {
    if (sortedMeters.length === 0 || isBatchReading) return;

    const currentMeters = [...sortedMeters];
    batchCancelledRef.current = false;
    setIsBatchReading(true);
    setBatchIndex(0);

    try {
      for (let i = 0; i < currentMeters.length; i++) {
        if (batchCancelledRef.current || !isMountedRef.current) break;
        setBatchIndex(i);
        await handleRemoteReading(currentMeters[i]);
        if (i < currentMeters.length - 1 && !batchCancelledRef.current && isMountedRef.current) {
          await new Promise<void>(resolve => {
            const t = setTimeout(() => resolve(), readingInterval);
            timeoutIdsRef.current.set(`batch-${i}`, t);
          });
        }
      }
    } finally {
      if (isMountedRef.current) {
        setIsBatchReading(false);
        setBatchIndex(0);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h4 className="text-md font-medium text-gray-700">远程抄表</h4>
          <p className="text-xs text-gray-500 mt-1">拖拽左侧图标可调整表具顺序</p>
        </div>
        <div className="flex items-center gap-3">
          {isEditingInterval ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="200"
                max="10000"
                step="100"
                value={tempInterval}
                onChange={(e) => setTempInterval(e.target.value)}
                className="w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="毫秒"
              />
              <button
                onClick={() => {
                  const val = parseInt(tempInterval, 10);
                  if (!isNaN(val) && val >= 200 && val <= 10000) {
                    setReadingInterval(val);
                  }
                  setIsEditingInterval(false);
                }}
                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
              >
                确定
              </button>
              <button
                onClick={() => {
                  setTempInterval(String(readingInterval));
                  setIsEditingInterval(false);
                }}
                className="px-3 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setTempInterval(String(readingInterval));
                setIsEditingInterval(true);
              }}
              disabled={isBatchReading}
              className={`px-3 py-2 text-xs rounded-md border ${
                isBatchReading
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              抄表间隔: {readingInterval}ms
            </button>
          )}
          <button
            onClick={handleBatchReading}
            disabled={isBatchReading || sortedMeters.length === 0}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isBatchReading || sortedMeters.length === 0
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {isBatchReading ? (
              <RefreshCw size={18} className="mr-2 animate-spin" />
            ) : (
              <Play size={18} className="mr-2" />
            )}
            {isBatchReading ? `正在抄表 (${batchIndex + 1}/${sortedMeters.length})` : '一键远程抄表'}
          </button>
        </div>
      </div>
      <div ref={tableRef} className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-12 px-4 py-3"></th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                表编号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                类型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                网关IP
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                从站地址
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                最新读数(m³/kWh)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                最新抄表时间
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedMeters.map((meter) => {
              const property = properties.find(p => p.id === meter.propertyId);
              const latestReading = getLatestReading(meter.id);
              const isDragging = draggedId === meter.id;
              const isDragOver = dragOverId === meter.id;

              return (
                <tr
                  key={meter.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, meter.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, meter.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, meter.id)}
                  className={`transition-all cursor-move ${
                    isDragging ? 'opacity-50 bg-gray-100' :
                    isDragOver ? 'bg-blue-50 border-t-2 border-blue-500' :
                    'hover:bg-gray-50'
                  }`}
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center">
                      <GripVertical size={16} className="text-gray-400 hover:text-gray-600 cursor-grab" />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {meter.meterNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      {meter.meterType === 'water' ?
                        <Droplets size={16} className="text-blue-500 mr-2" /> :
                        <Zap size={16} className="text-yellow-500 mr-2" />
                      }
                      {meter.meterType === 'water' ? '水表' : '电表'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未绑定'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.ipAddress || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {meter.slaveId || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      status[meter.id] === 'reading' ? 'bg-blue-100 text-blue-800' :
                      status[meter.id] === 'success' ? 'bg-green-100 text-green-800' :
                      status[meter.id] === 'error' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {status[meter.id] === 'reading' ? '抄表中...' :
                       status[meter.id] === 'success' ? '成功' :
                       status[meter.id] === 'error' ? '失败' : '就绪'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {readingValue[meter.id] !== undefined ? readingValue[meter.id] :
                     (latestReading && latestReading.rawValue !== undefined && latestReading.rawValue !== null ? Number((latestReading.rawValue * 0.01).toFixed(2)) : '-')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {latestReading ? formatReadingDate(latestReading.readingDate) : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRemoteReading(meter)}
                        disabled={status[meter.id] === 'reading' || isBatchReading}
                        className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                          status[meter.id] === 'reading' || isBatchReading ?
                          'bg-gray-300 text-gray-600 cursor-not-allowed' :
                          'bg-blue-900 text-white hover:bg-blue-800'
                        }`}
                      >
                        {status[meter.id] === 'reading' ? (
                          <RefreshCw size={16} className="mr-1 animate-spin" />
                        ) : status[meter.id] === 'success' ? (
                          <Check size={16} className="mr-1" />
                        ) : status[meter.id] === 'error' ? (
                          <X size={16} className="mr-1" />
                        ) : (
                          <RefreshCw size={16} className="mr-1" />
                        )}
                        远程抄表
                      </button>
                    </div>
                    {errorMessage[meter.id] && (
                      <div className="mt-1 text-xs text-red-600 flex items-center">
                        <AlertCircle size={12} className="mr-1" />
                        {errorMessage[meter.id]}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {sortedMeters.length === 0 && (
              <tr>
                <td colSpan={10} className="px-6 py-8 text-center text-sm text-gray-500">
                  暂无可用的智能表具，请先在"水表管理"或"电表管理"中添加表具
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h5 className="font-medium text-blue-800 mb-2">操作说明</h5>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 添加表具时请填写<strong>网关IP地址</strong>和<strong>从站地址</strong></li>
          <li>• 网关IP：TAS-LAN-869网关的IP地址</li>
          <li>• 从站地址：水表的Modbus地址（查看水表标签或说明书）</li>
          <li>• 点击"远程抄表"按钮获取表具的实时读数</li>
          <li>• 抄表成功后会自动保存读数记录</li>
          <li>• 拖拽左侧图标可调整表具显示顺序</li>
        </ul>
      </div>
      <style>{`
        .dragging {
          user-select: none;
        }
      `}</style>
    </div>
  );
};

export default RemoteMeterReading;
