import React from 'react';
import { ContractTemplate } from '../types';

interface ContractTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTemplate: ContractTemplate | null;
  formData: {
    name: string;
    content: string;
  };
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ContractTemplateModal: React.FC<ContractTemplateModalProps> = ({
  isOpen,
  onClose,
  editingTemplate,
  formData,
  onFormChange,
  onSubmit,
  onFileUpload
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {editingTemplate ? '编辑合同模板' : '添加合同模板'}
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              模板名称
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={onFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
              模板内容
            </label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={onFormChange}
              rows={15}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入合同模板内容，可使用以下变量（中文说明）：
{landlordName} - 房东姓名
{landlordIdCard} - 房东身份证号
{landlordPhone} - 房东联系电话
{tenantName} - 租户姓名
{tenantIdCard} - 租户身份证号
{tenantPhone} - 租户联系电话
{propertyAddress} - 房屋地址
{propertyArea} - 房屋面积（平方米）
{propertyType} - 房屋户型
{startDate} - 合同开始日期
{endDate} - 合同结束日期
{leaseMonths} - 租赁月数
{monthlyRent} - 月租金（数字）
{monthlyRentText} - 月租金（中文大写）
{paymentCycle} - 支付周期（月付/季付/半年付/年付）
{deposit} - 押金（数字）
{depositText} - 押金（中文大写）
{otherTerms} - 补充条款
{signDate} - 签约日期"
              required
            />
          </div>
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">从WORD文件导入</h4>
            <input
              type="file"
              accept=".docx,.doc"
              onChange={onFileUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
            <p className="text-xs text-gray-500 mt-1">支持上传Word文档（.doc, .docx），最大10MB</p>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-700 text-white rounded-md hover:bg-green-600"
            >
              {editingTemplate ? '更新' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContractTemplateModal;