import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Upload, ArrowLeft, FileQuestion } from 'lucide-react';
import { ContractTemplate } from '../types';
import * as mammoth from 'mammoth';
import ContractTemplateModal from './ContractTemplateModal';

const ContractTemplates: React.FC = () => {
  const { contractTemplates, addContractTemplate, updateContractTemplate, deleteContractTemplate } = useAppStore();
  const { isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isVariableHelpModalOpen, setIsVariableHelpModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ContractTemplate | null>(null);
  const [templateFormData, setTemplateFormData] = useState({
    name: '',
    content: '',
  });
  
  // 模板变量说明
  const templateVariables = [
    { variable: '{landlordName}', description: '房东姓名' },
    { variable: '{landlordIdCard}', description: '房东身份证号' },
    { variable: '{landlordPhone}', description: '房东联系电话' },
    { variable: '{tenantName}', description: '租户姓名' },
    { variable: '{tenantIdCard}', description: '租户身份证号' },
    { variable: '{tenantPhone}', description: '租户联系电话' },
    { variable: '{propertyAddress}', description: '房屋地址' },
    { variable: '{propertyArea}', description: '房屋面积' },
    { variable: '{propertyType}', description: '房屋户型' },
    { variable: '{startDate}', description: '合同开始日期' },
    { variable: '{endDate}', description: '合同结束日期' },
    { variable: '{leaseMonths}', description: '租赁月数' },
    { variable: '{monthlyRent}', description: '月租金金额' },
    { variable: '{monthlyRentText}', description: '月租金中文大写' },
    { variable: '{paymentCycle}', description: '付款周期' },
    { variable: '{deposit}', description: '押金金额' },
    { variable: '{depositText}', description: '押金中文大写' },
    { variable: '{otherTerms}', description: '其他补充条款' },
    { variable: '{signDate}', description: '合同签署日期' },
  ];

  const handleOpenTemplateModal = (template: ContractTemplate | null = null) => {
    if (template) {
      setEditingTemplate(template);
      setTemplateFormData({
        name: template.name,
        content: template.content,
      });
    } else {
      setEditingTemplate(null);
      setTemplateFormData({
        name: '',
        content: '',
      });
    }
    setIsTemplateModalOpen(true);
  };

  const handleCloseTemplateModal = () => {
    setIsTemplateModalOpen(false);
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTemplateFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTemplate) {
      updateContractTemplate(editingTemplate.id, templateFormData);
    } else {
      addContractTemplate(templateFormData);
    }
    setIsTemplateModalOpen(false);
  };

  const handleTemplateDelete = (id: string) => {
    if (window.confirm('确定要删除这个模板吗？')) {
      deleteContractTemplate(id);
    }
  };

  // 处理WORD文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 添加文件大小限制
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      alert('文件大小不能超过10MB');
      return;
    }

    try {
      const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      setTemplateFormData(prev => ({
        ...prev,
        content: result.value
      }));
      alert('文件上传成功，已将内容提取到模板编辑框中');
    } catch (error) {
      console.error('文件解析失败:', error);
      alert('文件解析失败，请确保上传的是有效的WORD文件');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/contracts')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            返回
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">合同模板管理</h1>
            <p className="text-gray-600">管理所有合同模板</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setIsVariableHelpModalOpen(true)}
            className="bg-orange-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-orange-500 transition-colors"
          >
            <FileQuestion size={18} className="mr-2" />
            模板变量说明
          </button>
          <button
            onClick={() => handleOpenTemplateModal()}
            className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
          >
            <Plus size={18} className="mr-2" />
            添加模板
          </button>
        </div>
      </div>

      {/* 合同模板列表 */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">模板列表</h2>
          <p className="text-gray-600">管理所有合同模板</p>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    模板名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    模板内容
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contractTemplates.map((template) => (
                  <tr key={template.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {template.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="line-clamp-2">
                        {template.content.replace(/\{[^}]+\}/g, '<变量>').substring(0, 100)}...
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleOpenTemplateModal(template)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                        title="编辑"
                      >
                        <Edit size={18} />
                      </button>
                      {isAdmin() && (
                        <button
                          onClick={() => handleTemplateDelete(template.id)}
                          className="text-red-600 hover:text-red-900"
                          title="删除"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 合同模板模态框 */}
      <ContractTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={handleCloseTemplateModal}
        editingTemplate={editingTemplate}
        formData={templateFormData}
        onFormChange={handleTemplateChange}
        onSubmit={handleTemplateSubmit}
        onFileUpload={handleFileUpload}
      />
      
      {/* 模板变量说明模态框 */}
      {isVariableHelpModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">合同模板变量说明</h3>
              <button 
                onClick={() => setIsVariableHelpModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <p className="text-gray-600 mb-3 text-sm">
                在合同模板中使用以下变量，系统会在生成合同时自动替换为实际内容：
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {templateVariables.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                    <code className="flex-shrink-0 text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs font-mono">
                      {item.variable}
                    </code>
                    <span className="text-gray-700 text-sm">{item.description}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-xs">
                  <strong>提示：</strong> 请确保在模板中正确使用这些变量，变量名必须完全匹配，包括花括号。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractTemplates;