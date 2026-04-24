import React from 'react';
import { Contract } from '../../../types';
import { useAppStore } from '../../../store/appStore';

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingContract: Contract | null;
  formData: any;
  properties: any[];
  tenants: any[];
  landlords: any[];
  meterReadings: any[];
  onSubmit: (e: React.FormEvent, isDraft?: boolean) => void;
  onSaveDraft: (e: React.FormEvent) => void;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onPreviewCurrentContract: () => void;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

const ContractModal: React.FC<ContractModalProps> = ({
  isOpen,
  onClose,
  editingContract,
  formData,
  properties,
  tenants,
  landlords,
  meterReadings,
  onSubmit,
  onSaveDraft,
  onFormChange,
  onPreviewCurrentContract,
  setFormData
}) => {
  const { contractTemplates } = useAppStore();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {editingContract ? '编辑合同' : '添加合同'}
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          {/* 基本信息 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">基本信息</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                  房源房号
                </label>
                <select
                  id="propertyId"
                  name="propertyId"
                  value={formData.propertyId}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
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
                <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700 mb-1">
                  租户
                </label>
                <select
                  id="tenantId"
                  name="tenantId"
                  value={formData.tenantId}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                >
                  <option value="">请选择</option>
                  {tenants.map((tenant) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="landlordId" className="block text-sm font-medium text-gray-700 mb-1">
                  房东
                </label>
                <select
                  id="landlordId"
                  name="landlordId"
                  value={formData.landlordId}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                >
                  <option value="">请选择</option>
                  {landlords.map((landlord) => (
                    <option key={landlord.id} value={landlord.id}>
                      {landlord.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  合同状态
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '已过期' || formData.status === '已终止')}
                >
                  {!editingContract || formData.status !== '有效' ? (
                    <option value="草稿">草稿</option>
                  ) : null}
                  <option value="有效">生效</option>
                  <option value="已过期">已过期</option>
                  <option value="已终止">已终止</option>
                </select>
              </div>
              <div>
                <label htmlFor="contractNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  合同编号
                </label>
                <input
                  type="text"
                  id="contractNumber"
                  name="contractNumber"
                  value={formData.contractNumber}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-10"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="templateId" className="block text-sm font-medium text-gray-700 mb-1">
                  合同模板
                </label>
                <select
                  id="templateId"
                  name="templateId"
                  value={formData.templateId}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                >
                  <option value="">请选择</option>
                  {contractTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* 补充条款 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">补充条款</h4>
            <div>
              <textarea
                id="terms"
                name="terms"
                value={formData.terms}
                onChange={onFormChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入合同的补充条款"
                disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
              />
            </div>
          </div>
          
          {/* 租赁信息 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">租赁信息</h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                  开始日期
                </label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={formData.startDate}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                  结束日期
                </label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  value={formData.endDate}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700 mb-1">
                  月租金 (¥)
                </label>
                <input
                  type="number"
                  id="monthlyRent"
                  name="monthlyRent"
                  value={formData.monthlyRent}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="deposit" className="block text-sm font-medium text-gray-700 mb-1">
                  押金 (¥)
                </label>
                <input
                  type="number"
                  id="deposit"
                  name="deposit"
                  value={formData.deposit}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="paymentCycle" className="block text-sm font-medium text-gray-700 mb-1">
                  支付周期
                </label>
                <select
                  id="paymentCycle"
                  name="paymentCycle"
                  value={formData.paymentCycle}
                  onChange={onFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                >
                  <option value="月付">月付</option>
                  <option value="季付">季付</option>
                  <option value="半年付">半年付</option>
                  <option value="年付">年付</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* 设施设备 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">设施设备</h4>
            <div>
              {formData.facilities && formData.facilities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {formData.facilities.map((facility: string) => (
                    <span key={facility} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {facility}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">请先选择房源以查看设施设备</p>
              )}
            </div>
          </div>
          
          {/* 账单生成设置 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">账单生成设置</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label htmlFor="billGenerationDay" className="block text-sm font-medium text-gray-700 mb-1">
                  账单生成日期 (每月)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="billGenerationDay"
                    name="billGenerationDay"
                    value={formData.billGenerationDay}
                    onChange={onFormChange}
                    min="1"
                    max="31"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10 text-right"
                    disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
                    日
                  </span>
                </div>
              </div>
              <div>
                <label htmlFor="billPaymentDueDay" className="block text-sm font-medium text-gray-700 mb-1">
                  支付截止日期 (每月)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="billPaymentDueDay"
                    name="billPaymentDueDay"
                    value={formData.billPaymentDueDay}
                    onChange={onFormChange}
                    min="1"
                    max="31"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10 text-right"
                    disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
                    日
                  </span>
                </div>
              </div>
              <div>
                <label htmlFor="initialWaterMeter" className="block text-sm font-medium text-gray-700 mb-1">
                  水表初始读数 (吨)
                </label>
                <input
                  type="number"
                  id="initialWaterMeter"
                  name="initialWaterMeter"
                  value={formData.initialWaterMeter}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="initialElectricityMeter" className="block text-sm font-medium text-gray-700 mb-1">
                  电表初始读数 (度)
                </label>
                <input
                  type="number"
                  id="initialElectricityMeter"
                  name="initialElectricityMeter"
                  value={formData.initialElectricityMeter}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
            </div>
          </div>
          
          {/* 费用费率设置 */}
          <div className="bg-gray-50 p-3 rounded-md mb-3">
            <h4 className="font-medium text-gray-700 mb-3">费用费率设置 (留空使用默认值)</h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label htmlFor="waterRate" className="block text-sm font-medium text-gray-700 mb-1">
                  水费费率 (元/吨)
                </label>
                <input
                  type="number"
                  id="waterRate"
                  name="waterRate"
                  value={formData.waterRate}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="electricityRate" className="block text-sm font-medium text-gray-700 mb-1">
                  电费费率 (元/度)
                </label>
                <input
                  type="number"
                  id="electricityRate"
                  name="electricityRate"
                  value={formData.electricityRate}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="internetAmount" className="block text-sm font-medium text-gray-700 mb-1">
                  网络费 (元/月)
                </label>
                <input
                  type="number"
                  id="internetAmount"
                  name="internetAmount"
                  value={formData.internetAmount}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="sanitationAmount" className="block text-sm font-medium text-gray-700 mb-1">
                  卫生费 (元/月)
                </label>
                <input
                  type="number"
                  id="sanitationAmount"
                  name="sanitationAmount"
                  value={formData.sanitationAmount}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
              <div>
                <label htmlFor="propertyFeeAmount" className="block text-sm font-medium text-gray-700 mb-1">
                  物业费 (元/月)
                </label>
                <input
                  type="number"
                  id="propertyFeeAmount"
                  name="propertyFeeAmount"
                  value={formData.propertyFeeAmount}
                  onChange={onFormChange}
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={editingContract && (formData.status === '有效' || formData.status === '已过期' || formData.status === '已终止')}
                />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-3 border-t border-gray-200">
            {editingContract && (formData.status === '已过期' || formData.status === '已终止') ? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                关闭窗口
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                {(!editingContract || (formData.status !== '有效' && formData.status !== '已过期' && formData.status !== '已终止')) && (
                  <button
                    type="button"
                    onClick={onSaveDraft}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    存草稿
                  </button>
                )}
                <button
                  type="button"
                  onClick={onPreviewCurrentContract}
                  className="px-4 py-2 bg-purple-700 text-white rounded-md hover:bg-purple-600 transition-colors"
                >
                  预览合同
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
                >
                  {editingContract ? '保存修改' : '确定'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContractModal;