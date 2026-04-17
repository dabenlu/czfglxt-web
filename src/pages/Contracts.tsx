import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2, Search, FileText, Download } from 'lucide-react';

const Contracts: React.FC = () => {
  const { contracts, properties, tenants, contractTemplates, meterReadings, addContract, updateContract, deleteContract, addContractTemplate, updateContractTemplate, deleteContractTemplate, updateProperty } = useAppStore();
  const { isAdmin } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<any>(null);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [previewContent, setPreviewContent] = useState('');
  const [formData, setFormData] = useState({
    propertyId: '',
    tenantId: '',
    contractNumber: '',
    templateId: '',
    startDate: '',
    endDate: '',
    monthlyRent: 0,
    deposit: 0,
    paymentCycle: '月付',
    status: '有效',
    terms: '',
    initialWaterMeter: 0,
    initialElectricityMeter: 0,
  });
  const [templateFormData, setTemplateFormData] = useState({
    name: '',
    content: '',
  });

  // 生成合同编号
  const generateContractNumber = () => {
    const today = new Date();
    const dateStr = today.getFullYear().toString() + 
                    String(today.getMonth() + 1).padStart(2, '0') + 
                    String(today.getDate()).padStart(2, '0');
    
    // 查找今天的所有合同
    const todayContracts = contracts.filter(contract => 
      contract.contractNumber.startsWith(`HT${dateStr}-`)
    );
    
    // 计算序号
    const sequence = todayContracts.length + 1;
    const sequenceStr = String(sequence).padStart(2, '0');
    
    return `HT${dateStr}-${sequenceStr}`;
  };

  const handleOpenModal = (contract: any = null) => {
    if (contract) {
      setEditingContract(contract);
      
      // 获取该房源的最新抄表数据
      const propertyWaterReadings = meterReadings.filter(reading => 
        reading.propertyId === contract.propertyId && reading.meterType === 'water'
      ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
      
      const propertyElectricityReadings = meterReadings.filter(reading => 
        reading.propertyId === contract.propertyId && reading.meterType === 'electricity'
      ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
      
      setFormData({
        propertyId: contract.propertyId,
        tenantId: contract.tenantId,
        contractNumber: contract.contractNumber,
        templateId: contract.templateId || '',
        startDate: contract.startDate,
        endDate: contract.endDate,
        monthlyRent: contract.monthlyRent,
        deposit: contract.deposit,
        paymentCycle: contract.paymentCycle,
        status: contract.status,
        terms: contract.terms,
        initialWaterMeter: contract.initialWaterMeter || (propertyWaterReadings.length > 0 ? propertyWaterReadings[0].readingValue : 0),
        initialElectricityMeter: contract.initialElectricityMeter || (propertyElectricityReadings.length > 0 ? propertyElectricityReadings[0].readingValue : 0),
      });
    } else {
      setEditingContract(null);
      // 设置默认值
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      const endDate = new Date(today);
      endDate.setMonth(today.getMonth() + 12);
      endDate.setDate(endDate.getDate() - 1);
      const endDateStr = endDate.toISOString().split('T')[0];
      
      // 查找标准合同模板
      const standardTemplate = contractTemplates.find(template => template.name === '标准合同') || contractTemplates.find(template => template.name === '标准房屋租赁合同');
      
      setFormData({
        propertyId: '',
        tenantId: '',
        contractNumber: generateContractNumber(),
        templateId: standardTemplate?.id || '',
        startDate: todayStr,
        endDate: endDateStr,
        monthlyRent: 1400,
        deposit: 1400,
        paymentCycle: '月付',
        status: '草稿',
        terms: '',
        initialWaterMeter: 0,
        initialElectricityMeter: 0,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'monthlyRent') {
      const monthlyRent = parseFloat(value);
      setFormData(prev => ({
        ...prev,
        monthlyRent: monthlyRent,
        deposit: monthlyRent // 押金=月租金
      }));
    } else if (name === 'propertyId') {
      const propertyId = value;
      setFormData(prev => ({
        ...prev,
        propertyId: propertyId
      }));
      
      // 获取该房源的最新抄表数据
      if (propertyId) {
        const propertyWaterReadings = meterReadings.filter(reading => 
          reading.propertyId === propertyId && reading.meterType === 'water'
        ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
        
        const propertyElectricityReadings = meterReadings.filter(reading => 
          reading.propertyId === propertyId && reading.meterType === 'electricity'
        ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
        
        setFormData(prev => ({
          ...prev,
          initialWaterMeter: propertyWaterReadings.length > 0 ? propertyWaterReadings[0].readingValue : 0,
          initialElectricityMeter: propertyElectricityReadings.length > 0 ? propertyElectricityReadings[0].readingValue : 0
        }));
      }
    } else if (name === 'startDate') {
      // 计算结束日期为开始日期加12个月减1天
      const startDate = new Date(value);
      const endDate = new Date(startDate);
      endDate.setMonth(startDate.getMonth() + 12);
      endDate.setDate(endDate.getDate() - 1);
      
      // 确保结束日期格式正确
      const endDateStr = endDate.toISOString().split('T')[0];
      
      setFormData(prev => ({
        ...prev,
        startDate: value,
        endDate: endDateStr
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: name === 'deposit' || name === 'initialWaterMeter' || name === 'initialElectricityMeter' ? parseFloat(value) : value
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent, isDraft = false) => {
    e.preventDefault();
    const contractData = {
      ...formData,
      status: isDraft ? '草稿' : formData.status
    };
    
    // 检查该房源是否有未结束或未终止的合同
    if (!editingContract) {
      const today = new Date();
      const existingContract = contracts.find(contract => 
        contract.propertyId === formData.propertyId && 
        contract.id !== editingContract?.id && 
        (contract.status === '有效' || contract.status === '草稿') && 
        new Date(contract.endDate) >= today
      );
      
      if (existingContract) {
        alert('该房源存在未结束或未终止的合同，无法添加新合同');
        return;
      }
    }
    
    // 当合同状态设置为生效、已过期或已终止时，提示用户
    if (!isDraft) {
      if (contractData.status === '有效' && (editingContract?.status !== '有效' || !editingContract)) {
        if (!window.confirm('合同生效后，除状态外的其他信息将无法修改，确定要继续吗？')) {
          return;
        }
      } else if ((contractData.status === '已过期' || contractData.status === '已终止') && editingContract && (editingContract.status !== '已过期' && editingContract.status !== '已终止')) {
        if (!window.confirm('合同状态变为已过期或已终止后，所有信息将无法修改，确定要继续吗？')) {
          return;
        }
      }
    }
    
    if (editingContract) {
      updateContract(editingContract.id, contractData);
    } else {
      addContract(contractData);
    }
    
    // 根据合同状态更新房源状态
    if (formData.propertyId && !isDraft) {
      if (contractData.status === '有效') {
        updateProperty(formData.propertyId, { status: '已出租' });
      } else if (contractData.status === '已过期' || contractData.status === '已终止') {
        updateProperty(formData.propertyId, { status: '空闲' });
      }
    }
    
    // 重置状态
    setEditingContract(null);
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const endDate = new Date(today);
    endDate.setMonth(today.getMonth() + 12);
    endDate.setDate(endDate.getDate() - 1);
    const endDateStr = endDate.toISOString().split('T')[0];
    
    // 查找标准合同模板
    const standardTemplate = contractTemplates.find(template => template.name === '标准合同') || contractTemplates.find(template => template.name === '标准房屋租赁合同');
    
    setFormData({
      propertyId: '',
      tenantId: '',
      contractNumber: generateContractNumber(),
      templateId: standardTemplate?.id || '',
      startDate: todayStr,
      endDate: endDateStr,
      monthlyRent: 1400,
      deposit: 1400,
      paymentCycle: '月付',
      status: '草稿',
      terms: '',
      initialWaterMeter: 0,
      initialElectricityMeter: 0,
    });
    
    setIsModalOpen(false);
  };
  
  const handleSaveDraft = (e: React.FormEvent) => {
    handleSubmit(e, true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个合同吗？')) {
      deleteContract(id);
    }
  };

  // 合同模板相关方法
  const handleOpenTemplateModal = (template: any = null) => {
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

  // 合同生成相关方法
  const handleOpenGenerateModal = (contract: any) => {
    setEditingContract(contract);
    setSelectedTemplateId('');
    setIsGenerateModalOpen(true);
  };

  const handleCloseGenerateModal = () => {
    setIsGenerateModalOpen(false);
  };

  const handleGenerateContract = () => {
    if (!selectedTemplateId) {
      alert('请选择一个合同模板');
      return;
    }

    const template = contractTemplates.find(t => t.id === selectedTemplateId);
    if (!template) return;

    const contract = editingContract;
    const property = properties.find(p => p.id === contract.propertyId);
    const tenant = tenants.find(t => t.id === contract.tenantId);

    // 计算租赁月数
    const startDate = new Date(contract.startDate);
    const endDate = new Date(contract.endDate);
    
    // 更准确的月份计算方法
    const years = endDate.getFullYear() - startDate.getFullYear();
    const months = endDate.getMonth() - startDate.getMonth();
    const days = endDate.getDate() - startDate.getDate();
    
    let leaseMonths = years * 12 + months;
    
    // 如果结束日期的天数大于等于开始日期的天数，需要加1个月
    if (days >= 0) {
      leaseMonths++;
    }
    
    // 确保至少为1个月
    leaseMonths = Math.max(1, leaseMonths);

    // 生成合同内容
    const contractContent = template.content
      .replace('{landlordName}', '房东')
      .replace('{landlordIdCard}', '123456789012345678')
      .replace('{landlordPhone}', '13800138000')
      .replace('{tenantName}', tenant?.name || '租户')
      .replace('{tenantIdCard}', tenant?.idCard || '123456789012345678')
      .replace('{tenantPhone}', tenant?.phone || '13900139000')
      .replace('{propertyAddress}', property?.address || '房屋地址')
      .replace('{propertyArea}', property?.area.toString() || '0')
      .replace('{propertyType}', property?.type || '户型')
      .replace('{startDate}', contract.startDate)
      .replace('{endDate}', contract.endDate)
      .replace('{leaseMonths}', leaseMonths.toString())
      .replace('{monthlyRent}', contract.monthlyRent.toString())
      .replace('{monthlyRentText}', '人民币' + contract.monthlyRent + '元')
      .replace('{paymentCycle}', contract.paymentCycle)
      .replace('{deposit}', contract.deposit.toString())
      .replace('{depositText}', '人民币' + contract.deposit + '元')
      .replace('{otherTerms}', contract.terms || '无')
      .replace(/\{signDate\}/g, new Date().toISOString().split('T')[0]);

    // 创建并下载WORD文件
    const blob = new Blob([contractContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `房屋租赁合同_${contract.contractNumber}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setIsGenerateModalOpen(false);
  };

  // 合同预览相关方法
  const handleOpenPreviewModal = (contract: any) => {
    setEditingContract(contract);
    setSelectedTemplateId(contract.templateId || '');
    setIsPreviewModalOpen(true);
    
    // 如果合同有模板ID，自动生成预览
    if (contract.templateId) {
      const template = contractTemplates.find(t => t.id === contract.templateId);
      if (template) {
        const property = properties.find(p => p.id === contract.propertyId);
        const tenant = tenants.find(t => t.id === contract.tenantId);

        // 计算租赁月数
        const startDate = new Date(contract.startDate);
        const endDate = new Date(contract.endDate);
        const leaseMonths = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));

        // 生成合同内容
        const contractContent = template.content
          .replace('{landlordName}', '房东')
          .replace('{landlordIdCard}', '123456789012345678')
          .replace('{landlordPhone}', '13800138000')
          .replace('{tenantName}', tenant?.name || '租户')
          .replace('{tenantIdCard}', tenant?.idCard || '123456789012345678')
          .replace('{tenantPhone}', tenant?.phone || '13900139000')
          .replace('{propertyAddress}', property?.address || '房屋地址')
          .replace('{propertyArea}', property?.area.toString() || '0')
          .replace('{propertyType}', property?.type || '户型')
          .replace('{startDate}', contract.startDate)
          .replace('{endDate}', contract.endDate)
          .replace('{leaseMonths}', leaseMonths.toString())
          .replace('{monthlyRent}', contract.monthlyRent.toString())
          .replace('{monthlyRentText}', '人民币' + contract.monthlyRent + '元')
          .replace('{paymentCycle}', contract.paymentCycle)
          .replace('{deposit}', contract.deposit.toString())
          .replace('{depositText}', '人民币' + contract.deposit + '元')
          .replace('{otherTerms}', contract.terms || '无')
          .replace(/\{signDate\}/g, new Date().toISOString().split('T')[0]);

        setPreviewContent(contractContent);
      }
    }
  };

  const handleClosePreviewModal = () => {
    setIsPreviewModalOpen(false);
  };

  const handlePreviewContract = () => {
    if (!selectedTemplateId) {
      alert('请选择一个合同模板');
      return;
    }

    const template = contractTemplates.find(t => t.id === selectedTemplateId);
    if (!template) return;

    const contract = editingContract;
    const property = properties.find(p => p.id === contract.propertyId);
    const tenant = tenants.find(t => t.id === contract.tenantId);

    // 计算租赁月数
    const startDate = new Date(contract.startDate);
    const endDate = new Date(contract.endDate);
    
    // 更准确的月份计算方法
    const years = endDate.getFullYear() - startDate.getFullYear();
    const months = endDate.getMonth() - startDate.getMonth();
    const days = endDate.getDate() - startDate.getDate();
    
    let leaseMonths = years * 12 + months;
    
    // 如果结束日期的天数大于等于开始日期的天数，需要加1个月
    if (days >= 0) {
      leaseMonths++;
    }
    
    // 确保至少为1个月
    leaseMonths = Math.max(1, leaseMonths);

    // 生成合同内容
    const contractContent = template.content
      .replace('{landlordName}', '房东')
      .replace('{landlordIdCard}', '123456789012345678')
      .replace('{landlordPhone}', '13800138000')
      .replace('{tenantName}', tenant?.name || '租户')
      .replace('{tenantIdCard}', tenant?.idCard || '123456789012345678')
      .replace('{tenantPhone}', tenant?.phone || '13900139000')
      .replace('{propertyAddress}', property?.address || '房屋地址')
      .replace('{propertyArea}', property?.area.toString() || '0')
      .replace('{propertyType}', property?.type || '户型')
      .replace('{startDate}', contract.startDate)
      .replace('{endDate}', contract.endDate)
      .replace('{leaseMonths}', leaseMonths.toString())
      .replace('{monthlyRent}', contract.monthlyRent.toString())
      .replace('{monthlyRentText}', '人民币' + contract.monthlyRent + '元')
      .replace('{paymentCycle}', contract.paymentCycle)
      .replace('{deposit}', contract.deposit.toString())
      .replace('{depositText}', '人民币' + contract.deposit + '元')
      .replace('{otherTerms}', contract.terms || '无')
      .replace(/\{signDate\}/g, new Date().toISOString().split('T')[0]);

    setPreviewContent(contractContent);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">合同管理</h1>
          <p className="text-gray-600">管理所有租赁合同</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => handleOpenTemplateModal()}
            className="bg-green-700 text-white px-4 py-2 rounded-md flex items-center hover:bg-green-600 transition-colors"
          >
            <FileText size={18} className="mr-2" />
            合同模板
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
          >
            <Plus size={18} className="mr-2" />
            添加合同
          </button>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索合同"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select className="ml-4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">全部状态</option>
            <option value="有效">生效</option>
            <option value="已过期">已过期</option>
            <option value="已终止">已终止</option>
          </select>
        </div>
      </div>

      {/* 合同列表 */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                合同编号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                租户
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                开始日期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                结束日期
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                月租金
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contracts.map((contract) => {
              const property = properties.find(p => p.id === contract.propertyId);
              const tenant = tenants.find(t => t.id === contract.tenantId);
              return (
                <tr key={contract.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {contract.contractNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未分配'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tenant?.name || '未分配'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contract.startDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contract.endDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ¥{contract.monthlyRent}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${contract.status === '有效' ? 'bg-green-100 text-green-800' : contract.status === '草稿' ? 'bg-blue-100 text-blue-800' : contract.status === '已过期' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {contract.status === '有效' ? '生效' : contract.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(contract)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                      title="编辑"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleOpenPreviewModal(contract)}
                      className="text-purple-600 hover:text-purple-900 mr-3"
                      title="生成预览"
                    >
                      <FileText size={18} />
                    </button>
                    <button
                      onClick={() => handleOpenGenerateModal(contract)}
                      className="text-green-600 hover:text-green-900 mr-3"
                      title="生成合同"
                    >
                      <Download size={18} />
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(contract.id)}
                        className="text-red-600 hover:text-red-900"
                        title="删除"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 添加/编辑合同模态框 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingContract ? '编辑合同' : '添加合同'}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* 基本信息 */}
              <div className="bg-gray-50 p-3 rounded-md mb-3">
                <h4 className="font-medium text-gray-700 mb-3">基本信息</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                  房源房号
                </label>
                    <select
                      id="propertyId"
                      name="propertyId"
                      value={formData.propertyId}
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                    <label htmlFor="contractNumber" className="block text-sm font-medium text-gray-700 mb-1">
                      合同编号
                    </label>
                    <input
                      type="text"
                      id="contractNumber"
                      name="contractNumber"
                      value={formData.contractNumber}
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                    onChange={handleChange}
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                      开始日期
                    </label>
                    <input
                      type="date"
                      id="startDate"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                      合同状态
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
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
                </div>
              </div>
              
              {/* 初始读数 */}
              <div className="bg-gray-50 p-3 rounded-md mb-3">
                <h4 className="font-medium text-gray-700 mb-3">初始读数</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="initialWaterMeter" className="block text-sm font-medium text-gray-700 mb-1">
                      水表初始读数 (吨)
                    </label>
                    <input
                      type="number"
                      id="initialWaterMeter"
                      name="initialWaterMeter"
                      value={formData.initialWaterMeter}
                      onChange={handleChange}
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
                      onChange={handleChange}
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
                    onClick={handleCloseModal}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    关闭窗口
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      取消
                    </button>
                    {(!editingContract || (formData.status !== '有效' && formData.status !== '已过期' && formData.status !== '已终止')) && (
                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        存草稿
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
                    >
                      {editingContract ? '保存修改' : '添加合同'}
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 合同模板管理模态框 */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingTemplate ? '编辑合同模板' : '合同模板管理'}
              </h3>
              <button onClick={handleCloseTemplateModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            
            {/* 模板列表 */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-3">现有模板</h4>
              <div className="space-y-2">
                {contractTemplates.map((template) => (
                  <div key={template.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
                    <div>
                      <p className="font-medium">{template.name}</p>
                      <p className="text-sm text-gray-500">{template.content.substring(0, 100)}...</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenTemplateModal(template)}
                        className="text-blue-600 hover:text-blue-900"
                        title="编辑"
                      >
                        <Edit size={16} />
                      </button>
                      {isAdmin() && (
                        <button
                          onClick={() => handleTemplateDelete(template.id)}
                          className="text-red-600 hover:text-red-900"
                          title="删除"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* 模板编辑/添加表单 */}
            <form onSubmit={handleTemplateSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  模板名称
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={templateFormData.name}
                  onChange={handleTemplateChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  value={templateFormData.content}
                  onChange={handleTemplateChange}
                  rows={8}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="使用{变量名}作为占位符，例如：{tenantName}、{propertyAddress}等"
                  required
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseTemplateModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
                >
                  {editingTemplate ? '保存修改' : '添加模板'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 合同生成模态框 */}
      {isGenerateModalOpen && editingContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">生成合同</h3>
              <button onClick={handleCloseGenerateModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  合同信息
                </label>
                <div className="bg-gray-50 p-3 rounded-md">
                  <p><span className="font-medium">合同编号：</span>{editingContract.contractNumber}</p>
                  <p><span className="font-medium">租户：</span>{tenants.find(t => t.id === editingContract.tenantId)?.name || '未分配'}</p>
                  <p><span className="font-medium">房源房号：</span>{properties.find(p => p.id === editingContract.propertyId)?.name || '未分配'}</p>
                  <p><span className="font-medium">租赁期限：</span>{editingContract.startDate} 至 {editingContract.endDate}</p>
                </div>
              </div>
              <div>
                <label htmlFor="templateId" className="block text-sm font-medium text-gray-700 mb-1">
                  选择合同模板
                </label>
                <select
                  id="templateId"
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择模板</option>
                  {contractTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseGenerateModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleGenerateContract}
                  className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
                >
                  生成并下载
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 合同预览模态框 */}
      {isPreviewModalOpen && editingContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">合同预览</h3>
              <button onClick={handleClosePreviewModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  合同信息
                </label>
                <div className="bg-gray-50 p-3 rounded-md">
                  <p><span className="font-medium">合同编号：</span>{editingContract.contractNumber}</p>
                  <p><span className="font-medium">租户：</span>{tenants.find(t => t.id === editingContract.tenantId)?.name || '未分配'}</p>
                  <p><span className="font-medium">房源房号：</span>{properties.find(p => p.id === editingContract.propertyId)?.name || '未分配'}</p>
                  <p><span className="font-medium">租赁期限：</span>{editingContract.startDate} 至 {editingContract.endDate}</p>
                </div>
              </div>
              <div>
                <label htmlFor="previewTemplateId" className="block text-sm font-medium text-gray-700 mb-1">
                  选择合同模板
                </label>
                <select
                  id="previewTemplateId"
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择模板</option>
                  {contractTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePreviewContract}
                  className="px-4 py-2 bg-purple-700 text-white rounded-md hover:bg-purple-600 transition-colors mr-3"
                >
                  生成预览
                </button>
              </div>
              {previewContent && (
                <div className="mt-4 border border-gray-200 rounded-md p-4 bg-gray-50 max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm">{previewContent}</pre>
                </div>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleClosePreviewModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contracts;
