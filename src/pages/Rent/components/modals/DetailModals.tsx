import React from 'react';
import { getDisplayPeriod, formatPeriodToChinese } from '../../utils/formatters';

interface ReceiptDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: any;
  tenants: any[];
  properties: any[];
}

interface ReceiptVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: any;
  tenants: any[];
  properties: any[];
  rentReceipts: any[];
}

interface UtilityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: any;
  tenants: any[];
  properties: any[];
}

interface UtilityVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: any;
  tenants: any[];
  properties: any[];
  utilityBills: any[];
}

export const ReceiptDetailModal: React.FC<ReceiptDetailModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  tenants,
  properties
}) => {
  if (!isOpen || !editingItem) return null;

  const tenant = tenants.find(t => t.id === editingItem.tenantId);
  const property = properties.find(p => p.id === editingItem.propertyId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">房租收款通知单</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <div className="border-2 border-gray-200 rounded-lg p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-blue-900">房租收款通知单</h2>
            <p className="text-gray-600 mt-2">
              费用期间：
              {getDisplayPeriod((editingItem as any).startDate, (editingItem as any).endDate, (editingItem as any).periodType || 'monthly', (editingItem as any).period || editingItem.month)}
            </p>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">房源房号:</span>
              <span className="font-medium">{property?.name || editingItem.propertyNumber || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">租户:</span>
              <span className="font-medium">{tenant?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">账单日期:</span>
              <span className="font-medium">{(editingItem as any).billDate || editingItem.issueDate || '-'}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">租金:</span>
                <span>¥{editingItem.rentAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">自来水费 (使用量: {(editingItem as any).waterUsage || 0}吨):</span>
                <span>¥{editingItem.waterAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">电费 (使用量: {(editingItem as any).electricityUsage || 0}度):</span>
                <span>¥{editingItem.electricityAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">上网费:</span>
                <span>¥{(editingItem as any).internetAmount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">卫生费:</span>
                <span>¥{(editingItem as any).sanitationAmount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">物业费:</span>
                <span>¥{(editingItem as any).propertyFeeAmount || 0}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>合计金额:</span>
                <span className="text-blue-900">¥{editingItem.totalAmount}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                editingItem.status === '已支付' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {editingItem.status}
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {editingItem.status === '已支付' && editingItem.paymentDate && (
                <span>支付日期: {editingItem.paymentDate}</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p>温馨提示：您本次应缴金额如上所示</p>
          <p className="mt-1">如有任何疑问，敬请及时与管理员联系。</p>
        </div>
      </div>
    </div>
  );
};

export const ReceiptVoucherModal: React.FC<ReceiptVoucherModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  tenants,
  properties,
  rentReceipts
}) => {
  if (!isOpen || !editingItem) return null;

  const tenant = tenants.find(t => t.id === editingItem.tenantId);
  const property = properties.find(p => p.id === editingItem.propertyId);
  const propertyNumber = property?.name || editingItem.propertyNumber || '';
  const paymentDate = editingItem.paymentDate || new Date().toISOString().split('T')[0];
  const dateStr = paymentDate.replace(/-/g, '');
  const sameDayReceipts = rentReceipts.filter(
    r => (property?.id === r.propertyId || r.propertyNumber === editingItem.propertyNumber) && 
         r.paymentDate === paymentDate && 
         r.status === '已支付'
  );
  const serialNumber = sameDayReceipts.length.toString().padStart(3, '0');
  const voucherNumber = `${propertyNumber}-${dateStr}-${serialNumber}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        {/* 水印 */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <div className="text-6xl font-bold text-red-700 transform -rotate-45">
            已收款
          </div>
        </div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">收款凭证</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <div className="border-2 border-gray-200 rounded-lg p-6 relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-red-700">房租收款凭证</h2>
            <p className="text-gray-600 mt-2">
              编号：{voucherNumber}
            </p>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">房源房号:</span>
              <span className="font-medium">{property?.name || editingItem.propertyNumber || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">租户:</span>
              <span className="font-medium">{tenant?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">费用期间:</span>
              <span>
                {getDisplayPeriod((editingItem as any).startDate, (editingItem as any).endDate, (editingItem as any).periodType || 'monthly', (editingItem as any).period || editingItem.month)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">账单日期:</span>
              <span className="font-medium">{(editingItem as any).billDate || editingItem.issueDate || '-'}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">租金:</span>
                <span>¥{editingItem.rentAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">自来水费 (使用量: {(editingItem as any).waterUsage || 0}吨):</span>
                <span>¥{editingItem.waterAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">电费 (使用量: {(editingItem as any).electricityUsage || 0}度):</span>
                <span>¥{editingItem.electricityAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">上网费:</span>
                <span>¥{(editingItem as any).internetAmount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">卫生费:</span>
                <span>¥{(editingItem as any).sanitationAmount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">物业费:</span>
                <span>¥{(editingItem as any).propertyFeeAmount || 0}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>合计金额:</span>
                <span className="text-red-700">¥{editingItem.totalAmount}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                已收款
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {editingItem.paymentDate && (
                <span>收款日期: {editingItem.paymentDate}</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p>此凭证为收款证明，请妥善保存</p>
          <p className="mt-1">如有疑问，请联系管理员</p>
        </div>
      </div>
    </div>
  );
};

export const UtilityDetailModal: React.FC<UtilityDetailModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  tenants,
  properties
}) => {
  if (!isOpen || !editingItem) return null;

  const tenant = tenants.find(t => t.id === editingItem.tenantId);
  const property = properties.find(p => p.id === editingItem.propertyId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">水电费账单</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <div className="border-2 border-gray-200 rounded-lg p-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-blue-900">水电费账单</h2>
            <p className="text-gray-600 mt-2">
              计费周期：{editingItem.startDate} 至 {editingItem.endDate}
            </p>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">房源房号:</span>
              <span className="font-medium">{property?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">租户:</span>
              <span className="font-medium">{tenant?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">账单日期:</span>
              <span className="font-medium">{(editingItem as any).billDate || (editingItem as any).issueDate || '-'}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">用水量:</span>
                <span>{editingItem.waterUsage}吨</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">水费单价:</span>
                <span>¥{editingItem.waterRate}/吨</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">水费金额:</span>
                <span className="font-bold text-blue-900">¥{editingItem.waterAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">用电量:</span>
                <span>{editingItem.electricityUsage}度</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">电费单价:</span>
                <span>¥{editingItem.electricityRate}/度</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">电费金额:</span>
                <span className="font-bold text-red-900">¥{editingItem.electricityAmount}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>水电总金额:</span>
                <span className="text-blue-900">¥{editingItem.totalAmount}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                editingItem.status === '已支付' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {editingItem.status}
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {editingItem.status === '已支付' && editingItem.paymentDate && (
                <span>支付日期: {editingItem.paymentDate}</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p>温馨提示：您本次应缴金额如上所示</p>
          <p className="mt-1">如有任何疑问，敬请及时与管理员联系。</p>
        </div>
      </div>
    </div>
  );
};

export const UtilityVoucherModal: React.FC<UtilityVoucherModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  tenants,
  properties,
  utilityBills
}) => {
  if (!isOpen || !editingItem) return null;

  const tenant = tenants.find(t => t.id === editingItem.tenantId);
  const property = properties.find(p => p.id === editingItem.propertyId);
  const propertyNumber = property?.name.split(' ')[1] || '';
  const paymentDate = editingItem.paymentDate || new Date().toISOString().split('T')[0];
  const dateStr = paymentDate.replace(/-/g, '');
  const sameDayBills = utilityBills.filter(
    b => b.propertyId === editingItem.propertyId && 
         b.paymentDate === paymentDate && 
         b.status === '已支付'
  );
  const serialNumber = sameDayBills.length.toString().padStart(3, '0');
  const voucherNumber = `${propertyNumber}-${dateStr}-${serialNumber}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        {/* 水印 */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <div className="text-6xl font-bold text-red-700 transform -rotate-45">
            已收款
          </div>
        </div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">支付凭证</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <div className="border-2 border-gray-200 rounded-lg p-6 relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-red-700">水电费支付凭证</h2>
            <p className="text-gray-600 mt-2">
              编号：{voucherNumber}
            </p>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-600">房源房号:</span>
              <span className="font-medium">{property?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">租户:</span>
              <span className="font-medium">{tenant?.name || '未分配'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">计费周期:</span>
              <span>{editingItem.startDate} 至 {editingItem.endDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">账单日期:</span>
              <span className="font-medium">{(editingItem as any).billDate || (editingItem as any).issueDate || '-'}</span>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">水费:</span>
                <span>¥{editingItem.waterAmount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">电费:</span>
                <span>¥{editingItem.electricityAmount}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>合计金额:</span>
                <span className="text-red-700">¥{editingItem.totalAmount}</span>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                已收款
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {editingItem.paymentDate && (
                <span>收款日期: {editingItem.paymentDate}</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p>此凭证为支付证明，请妥善保存</p>
          <p className="mt-1">如有疑问，请联系管理员</p>
        </div>
      </div>
    </div>
  );
};