import React from 'react';

interface UtilityBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  formData: any;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  tenants: any[];
  properties: any[];
  contracts?: any[];
}

const UtilityBillModal: React.FC<UtilityBillModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onFormChange,
  tenants,
  properties,
  contracts = []
}) => {
  if (!isOpen) return null;

  // 筛选当前选中房号的租户
  const filteredTenants = formData.propertyId 
    ? tenants.filter(tenant => tenant.propertyId === formData.propertyId)
    : tenants;
  
  // 筛选当前选中房号的合同
  const filteredContracts = formData.propertyId 
    ? contracts.filter(contract => contract.propertyId === formData.propertyId && contract.status === '有效')
    : contracts;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            添加水电费账单
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="propertyId" className="block text-xs font-medium text-gray-700 mb-1">
                房号
              </label>
              <select
                id="propertyId"
                name="propertyId"
                value={formData.propertyId}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <label htmlFor="tenantId" className="block text-xs font-medium text-gray-700 mb-1">
                租户
              </label>
              <select
                id="tenantId"
                name="tenantId"
                value={formData.tenantId}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择</option>
                {filteredTenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="contractId" className="block text-xs font-medium text-gray-700 mb-1">
              合同
            </label>
            <select
              id="contractId"
              name="contractId"
              value={formData.contractId}
              onChange={onFormChange}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">请选择</option>
              {filteredContracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  {contract.contractNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div>
              <label htmlFor="startDate" className="block text-xs font-medium text-gray-700 mb-1">
                计费开始日期
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-xs font-medium text-gray-700 mb-1">
                计费结束日期
              </label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="billDate" className="block text-xs font-medium text-gray-700 mb-1">
                账单日期
              </label>
              <input
                type="date"
                id="billDate"
                name="billDate"
                value={formData.billDate}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          {/* 水费相关 */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-3">
            <div>
              <label htmlFor="previousWaterMeter" className="block text-xs font-medium text-gray-700 mb-1">
                上期水表 (吨)
              </label>
              <input
                type="number"
                id="previousWaterMeter"
                name="previousWaterMeter"
                value={formData.previousWaterMeter}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="currentWaterMeter" className="block text-xs font-medium text-gray-700 mb-1">
                本期水表 (吨)
              </label>
              <input
                type="number"
                id="currentWaterMeter"
                name="currentWaterMeter"
                value={formData.currentWaterMeter}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="waterUsage" className="block text-xs font-medium text-gray-700 mb-1">
                用水量 (吨)
              </label>
              <input
                type="number"
                id="waterUsage"
                name="waterUsage"
                value={formData.waterUsage}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50"
                readOnly
              />
            </div>
            <div>
              <label htmlFor="waterRate" className="block text-xs font-medium text-gray-700 mb-1">
                水价 (元/吨)
              </label>
              <input
                type="number"
                id="waterRate"
                name="waterRate"
                value={formData.waterRate}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="waterAmount" className="block text-xs font-bold text-blue-900 mb-1">
                水费 (¥)
              </label>
              <input
                type="number"
                id="waterAmount"
                name="waterAmount"
                value={formData.waterAmount}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm font-bold text-blue-900 border border-gray-300 rounded-md bg-gray-50"
                readOnly
                required
              />
            </div>
          </div>
          
          {/* 电费相关 */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-3">
            <div>
              <label htmlFor="previousElectricityMeter" className="block text-xs font-medium text-gray-700 mb-1">
                上期电表 (度)
              </label>
              <input
                type="number"
                id="previousElectricityMeter"
                name="previousElectricityMeter"
                value={formData.previousElectricityMeter}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="currentElectricityMeter" className="block text-xs font-medium text-gray-700 mb-1">
                本期电表 (度)
              </label>
              <input
                type="number"
                id="currentElectricityMeter"
                name="currentElectricityMeter"
                value={formData.currentElectricityMeter}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="electricityUsage" className="block text-xs font-medium text-gray-700 mb-1">
                用电量 (度)
              </label>
              <input
                type="number"
                id="electricityUsage"
                name="electricityUsage"
                value={formData.electricityUsage}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50"
                readOnly
              />
            </div>
            <div>
              <label htmlFor="electricityRate" className="block text-xs font-medium text-gray-700 mb-1">
                电价 (元/度)
              </label>
              <input
                type="number"
                id="electricityRate"
                name="electricityRate"
                value={formData.electricityRate}
                onChange={onFormChange}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label htmlFor="electricityAmount" className="block text-xs font-bold text-red-900 mb-1">
                电费 (¥)
              </label>
              <input
                type="number"
                id="electricityAmount"
                name="electricityAmount"
                value={formData.electricityAmount}
                step="0.01"
                className="w-full px-3 py-1.5 text-sm font-bold text-red-900 border border-gray-300 rounded-md bg-gray-50"
                readOnly
                required
              />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-end items-center">
              <label htmlFor="totalAmount" className="block text-base font-bold text-blue-900 mr-4">
                水电总金额 (¥)
              </label>
              <input
                type="number"
                id="totalAmount"
                name="totalAmount"
                value={formData.totalAmount}
                step="0.01"
                className="w-48 px-4 py-2 text-base font-bold text-blue-900 border-2 border-blue-300 rounded-md bg-gray-50 text-right"
                readOnly
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            <div>
              <label htmlFor="paymentDate" className="block text-xs font-medium text-gray-700 mb-1">
                支付日期
              </label>
              <input
                type="date"
                id="paymentDate"
                name="paymentDate"
                value={formData.paymentDate}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="status" className="block text-xs font-medium text-gray-700 mb-1">
                状态
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={onFormChange}
                className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="未支付">未支付</option>
                <option value="已支付">已支付</option>
              </select>
            </div>
          </div>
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
              添加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UtilityBillModal;