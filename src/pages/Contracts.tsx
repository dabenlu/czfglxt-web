import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, FileText, Download, Upload } from 'lucide-react';
import { Contract, ContractTemplate, Landlord } from '../types';
import * as mammoth from 'mammoth';
import LandlordModal from './LandlordModal';
import { formatContractToHtml, formatContractForDownload } from '../utils/contractFormatter';

import ContractGenerateModal from './ContractGenerateModal';
import ContractModal from './Contracts/components/ContractModal';

// 辅助函数：计算租赁月数
const calculateLeaseMonths = (startDateStr: string, endDateStr: string) => {
  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);
  const years = endDate.getFullYear() - startDate.getFullYear();
  const months = endDate.getMonth() - startDate.getMonth();
  const days = endDate.getDate() - startDate.getDate();
  
  let leaseMonths = years * 12 + months;
  if (days >= 0) {
    leaseMonths++;
  }
  
  return Math.max(1, leaseMonths);
};

// 辅助函数：获取房东信息
const getLandlord = (landlords: any[], landlordId?: string) => {
  return landlords.find(l => l.id === landlordId) || landlords[0] || { name: '房东', idCard: '123456789012345678', phone: '13800138000' };
};

// 辅助函数：准备合同数据
const prepareContractData = (
  contract: any,
  property: any,
  tenant: any,
  landlord: any,
  formData?: any
) => {
  const data = formData || contract;
  const leaseMonths = calculateLeaseMonths(data.startDate, data.endDate);
  
  return {
    landlordName: landlord.name,
    landlordIdCard: landlord.idCard,
    landlordPhone: landlord.phone,
    tenantName: tenant?.name || '租户',
    tenantIdCard: tenant?.idCard || '123456789012345678',
    tenantPhone: tenant?.phone || '13900139000',
    propertyAddress: property?.address || '房屋地址',
    propertyArea: property?.area.toString() || '0',
    propertyType: property?.type || '户型',
    propertyFacilities: (data.facilities?.length > 0) ? data.facilities.join('、') : (property?.facilities?.length > 0) ? property.facilities.join('、') : '无',
    startDate: data.startDate,
    endDate: data.endDate,
    leaseMonths: leaseMonths.toString(),
    monthlyRent: data.monthlyRent.toString(),
    monthlyRentText: '人民币' + data.monthlyRent + '元',
    paymentCycle: data.paymentCycle,
    deposit: data.deposit.toString(),
    depositText: '人民币' + data.deposit + '元',
    otherTerms: data.terms || '无',
    signDate: new Date().toISOString().split('T')[0],
    contractNumber: data.contractNumber,
    initialWaterMeter: data.initialWaterMeter || '',
    initialElectricityMeter: data.initialElectricityMeter || ''
  };
};

// 辅助函数：下载文件
const downloadFile = (content: BlobPart, filename: string, type = 'application/msword') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const Contracts: React.FC = () => {
  const { contracts, properties, tenants, contractTemplates, meterReadings, landlords, addContract, updateContract, deleteContract, updateProperty, addLandlord, updateLandlord, deleteLandlord } = useAppStore();
  const { isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isLandlordModalOpen, setIsLandlordModalOpen] = useState(false);
  const [isCurrentPreviewModalOpen, setIsCurrentPreviewModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [editingLandlord, setEditingLandlord] = useState<Landlord | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [previewContent, setPreviewContent] = useState('');
  const [currentPreviewContent, setCurrentPreviewContent] = useState('');
  const [landlordFormData, setLandlordFormData] = useState({
    name: '',
    phone: '',
    idCard: '',
  });
  const [formData, setFormData] = useState({
    propertyId: '',
    tenantId: '',
    landlordId: '',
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
    facilities: [] as string[],
    // 账单生成相关字段
    billGenerationDay: 1,
    billPaymentDueDay: 15,
    includedUtilities: [] as string[],
    waterRate: 0,
    electricityRate: 0,
    internetAmount: 0,
    sanitationAmount: 0,
    propertyFeeAmount: 0,
    // 筛选字段
    filter: {
      contractNumber: '',
      propertyId: '',
      tenantId: '',
      status: '',
    },
  });
  const [filteredContracts, setFilteredContracts] = useState(contracts);

  // 监听合同变化，自动更新筛选后的列表
  useEffect(() => {
    const filtered = contracts.filter(contract => {
      if (formData.filter.contractNumber && !contract.contractNumber.toLowerCase().includes(formData.filter.contractNumber.toLowerCase())) return false;
      if (formData.filter.propertyId && contract.propertyId !== formData.filter.propertyId) return false;
      if (formData.filter.tenantId && contract.tenantId !== formData.filter.tenantId) return false;
      if (formData.filter.status && contract.status !== formData.filter.status) return false;
      return true;
    });
    setFilteredContracts(filtered);
  }, [contracts, formData.filter]);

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

  const handleOpenModal = (contract: Contract | null = null) => {
    if (contract) {
      setEditingContract(contract);
      
      // 获取该房源的最新抄表数据
      const propertyWaterReadings = meterReadings.filter(reading => 
        reading.propertyId === contract.propertyId && reading.meterType === 'water'
      ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
      
      const propertyElectricityReadings = meterReadings.filter(reading => 
        reading.propertyId === contract.propertyId && reading.meterType === 'electricity'
      ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
      
      // 获取该房源的设施设备
      const property = properties.find(p => p.id === contract.propertyId);
      
      setFormData({
        propertyId: contract.propertyId,
        tenantId: contract.tenantId,
        landlordId: contract.landlordId || '',
        contractNumber: contract.contractNumber,
        templateId: contract.templateId || '',
        startDate: contract.startDate,
        endDate: contract.endDate,
        monthlyRent: contract.monthlyRent,
        deposit: contract.deposit,
        paymentCycle: contract.paymentCycle,
        status: contract.status,
        terms: contract.terms,
        initialWaterMeter: contract.initialWaterMeter || (propertyWaterReadings.length > 0 ? propertyWaterReadings[0].rawValue * 0.01 : 0),
        initialElectricityMeter: contract.initialElectricityMeter || (propertyElectricityReadings.length > 0 ? propertyElectricityReadings[0].rawValue * 0.01 : 0),
        facilities: contract.facilities || property?.facilities || [],
        // 账单生成相关字段
        billGenerationDay: contract.billGenerationDay || 1,
        billPaymentDueDay: contract.billPaymentDueDay || 15,
        includedUtilities: contract.includedUtilities || [],
        waterRate: contract.waterRate || 0,
        electricityRate: contract.electricityRate || 0,
        internetAmount: contract.internetAmount || 0,
        sanitationAmount: contract.sanitationAmount || 0,
        propertyFeeAmount: contract.propertyFeeAmount || 0,
        // 筛选字段
        filter: formData.filter,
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
        landlordId: '',
        contractNumber: generateContractNumber(),
        templateId: standardTemplate?.id || '',
        startDate: todayStr,
        endDate: endDateStr,
        monthlyRent: 1400,
        deposit: 1400,
        paymentCycle: '月付',
        status: '草稿',
        terms: '1、租赁期内，承租人不得在房屋内使用明火灶具及其他明火器具。\n2、租赁期内，承租人不得在房屋内饲养任何宠物。',
        initialWaterMeter: 0,
        initialElectricityMeter: 0,
        facilities: [],
        // 账单生成相关字段
        billGenerationDay: 1,
        billPaymentDueDay: 15,
        includedUtilities: [],
        waterRate: 0,
        electricityRate: 0,
        internetAmount: 0,
        sanitationAmount: 0,
        propertyFeeAmount: 0,
        // 筛选字段
        filter: formData.filter,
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
      
      // 获取该房源的最新抄表数据和设施设备
      let initialWaterMeter = 0;
      let initialElectricityMeter = 0;
      let facilities: string[] = [];
      
      if (propertyId) {
        const propertyWaterReadings = meterReadings.filter(reading => 
          reading.propertyId === propertyId && reading.meterType === 'water'
        ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
        
        const propertyElectricityReadings = meterReadings.filter(reading => 
          reading.propertyId === propertyId && reading.meterType === 'electricity'
        ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
        
        const property = properties.find(p => p.id === propertyId);
        
        initialWaterMeter = propertyWaterReadings.length > 0 ? propertyWaterReadings[0].rawValue * 0.01 : 0;
        initialElectricityMeter = propertyElectricityReadings.length > 0 ? propertyElectricityReadings[0].rawValue * 0.01 : 0;
        facilities = property?.facilities || [];
      }
      
      setFormData(prev => ({
        ...prev,
        propertyId: propertyId,
        initialWaterMeter,
        initialElectricityMeter,
        facilities
      }));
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
        landlordId: '',
        contractNumber: generateContractNumber(),
        templateId: standardTemplate?.id || '',
        startDate: todayStr,
        endDate: endDateStr,
        monthlyRent: 1400,
        deposit: 1400,
        paymentCycle: '月付',
        status: '草稿',
        terms: '1、租赁期内，承租人不得在房屋内使用明火灶具及其他明火器具。\n2、租赁期内，承租人不得在房屋内饲养任何宠物。',
        initialWaterMeter: 0,
        initialElectricityMeter: 0,
        facilities: [],
        // 账单生成相关字段
        billGenerationDay: 1,
        billPaymentDueDay: 15,
        includedUtilities: [],
        waterRate: 0,
        electricityRate: 0,
        internetAmount: 0,
        sanitationAmount: 0,
        propertyFeeAmount: 0,
        // 筛选字段
        filter: formData.filter,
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

  // 合同续约方法
  const handleRenewContract = (contract: Contract) => {
    setEditingContract(null);
    
    // 生成新的合同编号
    const newContractNumber = generateContractNumber();
    
    // 计算新的开始日期和结束日期
    const newStartDate = contract.endDate;
    const newEndDate = new Date(newStartDate);
    newEndDate.setMonth(newEndDate.getMonth() + 12);
    newEndDate.setDate(newEndDate.getDate() - 1);
    const newEndDateStr = newEndDate.toISOString().split('T')[0];
    
    // 获取该房源的最新抄表数据
    const propertyWaterReadings = meterReadings.filter(reading => 
      reading.propertyId === contract.propertyId && reading.meterType === 'water'
    ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
    
    const propertyElectricityReadings = meterReadings.filter(reading => 
      reading.propertyId === contract.propertyId && reading.meterType === 'electricity'
    ).sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
    
    // 获取该房源的设施设备
      const property = properties.find(p => p.id === contract.propertyId);
      
      // 填充表单数据，基于原合同但更新日期和合同编号
      setFormData({
        propertyId: contract.propertyId,
        tenantId: contract.tenantId,
        landlordId: contract.landlordId || '',
        contractNumber: newContractNumber,
        templateId: contract.templateId || '',
        startDate: newStartDate,
        endDate: newEndDateStr,
        monthlyRent: contract.monthlyRent,
        deposit: contract.deposit,
        paymentCycle: contract.paymentCycle,
        status: '草稿', // 默认为草稿状态，用户可以手动改为有效
        terms: contract.terms,
        initialWaterMeter: propertyWaterReadings.length > 0 ? propertyWaterReadings[0].rawValue * 0.01 : 0,
        initialElectricityMeter: propertyElectricityReadings.length > 0 ? propertyElectricityReadings[0].rawValue * 0.01 : 0,
        facilities: contract.facilities || property?.facilities || [],
        // 账单生成相关字段
        billGenerationDay: contract.billGenerationDay || 1,
        billPaymentDueDay: contract.billPaymentDueDay || 15,
        includedUtilities: contract.includedUtilities || [],
        waterRate: contract.waterRate || 0,
        electricityRate: contract.electricityRate || 0,
        internetAmount: contract.internetAmount || 0,
        sanitationAmount: contract.sanitationAmount || 0,
        propertyFeeAmount: contract.propertyFeeAmount || 0,
        // 筛选字段
        filter: formData.filter,
      });
    
    setIsModalOpen(true);
  };

  
  // 房东信息相关方法
  const handleOpenLandlordModal = (landlord: Landlord | null = null) => {
    if (landlord) {
      setEditingLandlord(landlord);
      setLandlordFormData({
        name: landlord.name,
        phone: landlord.phone,
        idCard: landlord.idCard,
      });
    } else {
      setEditingLandlord(null);
      setLandlordFormData({
        name: '',
        phone: '',
        idCard: '',
      });
    }
    setIsLandlordModalOpen(true);
  };
  
  const handleCloseLandlordModal = () => {
    setIsLandlordModalOpen(false);
  };
  
  const handleLandlordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLandlordFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleLandlordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingLandlord) {
      updateLandlord(editingLandlord.id, landlordFormData);
    } else {
      addLandlord(landlordFormData);
    }
    setIsLandlordModalOpen(false);
  };
  
  const handleLandlordDelete = (id: string) => {
    if (window.confirm('确定要删除这个房东信息吗？')) {
      deleteLandlord(id);
    }
  };



  // 合同下载相关方法
  const handleOpenGenerateModal = (contract: Contract) => {
    setEditingContract(contract);
    // 自动选择合同模板：优先使用合同关联的模板，否则使用标准合同模板
    const templateId = contract.templateId || (contractTemplates.find(template => template.name === '标准合同') || contractTemplates.find(template => template.name === '标准房屋租赁合同') || contractTemplates[0])?.id || '';
    setSelectedTemplateId(templateId);
    setIsGenerateModalOpen(true);
    
    // 如果有模板，自动生成预览
    if (templateId) {
      setTimeout(() => {
        handlePreviewContract();
      }, 100);
    }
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
    if (!template || !editingContract) return;

    const property = properties.find(p => p.id === editingContract.propertyId);
    const tenant = tenants.find(t => t.id === editingContract.tenantId);
    const landlord = getLandlord(landlords, editingContract.landlordId);
    const contractData = prepareContractData(editingContract, property, tenant, landlord);
    const contractContent = formatContractForDownload(template.content, contractData);
    downloadFile(contractContent, `房屋租赁合同_${editingContract.contractNumber}.doc`);
    setIsGenerateModalOpen(false);
  };

  // 合同预览相关方法
  const handleOpenPreviewModal = (contract: Contract) => {
    setEditingContract(contract);
    setSelectedTemplateId(contract.templateId || '');
    setIsPreviewModalOpen(true);
    
    // 如果合同有模板ID，自动生成预览
    if (contract.templateId) {
      const template = contractTemplates.find(t => t.id === contract.templateId);
      if (template) {
        const property = properties.find(p => p.id === contract.propertyId);
        const tenant = tenants.find(t => t.id === contract.tenantId);
        const landlord = getLandlord(landlords, contract.landlordId);
        const contractData = prepareContractData(contract, property, tenant, landlord);
        const contractContent = formatContractToHtml(template.content, contractData);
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
    if (!template || !editingContract) return;

    const property = properties.find(p => p.id === editingContract.propertyId);
    const tenant = tenants.find(t => t.id === editingContract.tenantId);
    const landlord = getLandlord(landlords, editingContract.landlordId);
    const contractData = prepareContractData(editingContract, property, tenant, landlord);
    const contractContent = formatContractToHtml(template.content, contractData);
    setPreviewContent(contractContent);
  };

  // 预览当前表单中的合同（用于添加/编辑合同模态框）
  const handlePreviewCurrentContract = () => {
    if (!formData.templateId) {
      alert('请先选择一个合同模板');
      return;
    }

    if (!formData.propertyId) {
      alert('请先选择房源房号');
      return;
    }

    if (!formData.tenantId) {
      alert('请先选择租户');
      return;
    }

    const template = contractTemplates.find(t => t.id === formData.templateId);
    if (!template) return;

    const property = properties.find(p => p.id === formData.propertyId);
    const tenant = tenants.find(t => t.id === formData.tenantId);
    const landlord = getLandlord(landlords, formData.landlordId);
    const contractData = prepareContractData(null, property, tenant, landlord, formData);
    const contractContent = formatContractToHtml(template.content, contractData);
    setCurrentPreviewContent(contractContent);
    setIsCurrentPreviewModalOpen(true);
  };

  const handleCloseCurrentPreviewModal = () => {
    setIsCurrentPreviewModalOpen(false);
  };

  // 下载当前预览的合同
  const handleDownloadCurrentPreview = () => {
    const template = contractTemplates.find(t => t.id === formData.templateId);
    if (!template || !editingContract) return;

    const property = properties.find(p => p.id === formData.propertyId);
    const tenant = tenants.find(t => t.id === formData.tenantId);
    const landlord = getLandlord(landlords, formData.landlordId);
    const contractData = prepareContractData(null, property, tenant, landlord, formData);
    const contractContent = formatContractForDownload(template.content, contractData);
    downloadFile(contractContent, `合同预览_${formData.contractNumber}.doc`);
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
            onClick={() => handleOpenLandlordModal()}
            className="bg-purple-700 text-white px-4 py-2 rounded-md flex items-center hover:bg-purple-600 transition-colors"
          >
            <FileText size={18} className="mr-2" />
            房东信息
          </button>
          <button
            onClick={() => navigate('/contract-templates')}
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
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-contractNumber" className="block text-sm font-medium text-gray-700 mb-1">
              合同编号
            </label>
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                id="filter-contractNumber"
                name="contractNumber"
                value={formData.filter.contractNumber}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  filter: {
                    ...prev.filter,
                    contractNumber: e.target.value
                  }
                }))}
                placeholder="搜索合同编号"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-propertyId" className="block text-sm font-medium text-gray-700 mb-1">
              房源房号
            </label>
            <select
              id="filter-propertyId"
              name="propertyId"
              value={formData.filter.propertyId}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  propertyId: e.target.value
                }
              }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部房源</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-tenantId" className="block text-sm font-medium text-gray-700 mb-1">
              租户
            </label>
            <select
              id="filter-tenantId"
              name="tenantId"
              value={formData.filter.tenantId}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  tenantId: e.target.value
                }
              }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部租户</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 mb-1">
              合同状态
            </label>
            <select
              id="filter-status"
              name="status"
              value={formData.filter.status}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  status: e.target.value
                }
              }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部状态</option>
              <option value="有效">生效</option>
              <option value="已过期">已过期</option>
              <option value="已终止">已终止</option>
              <option value="草稿">草稿</option>
            </select>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                // 执行查询逻辑
                const filtered = contracts.filter(contract => {
                  if (formData.filter.contractNumber && !contract.contractNumber.toLowerCase().includes(formData.filter.contractNumber.toLowerCase())) return false;
                  if (formData.filter.propertyId && contract.propertyId !== formData.filter.propertyId) return false;
                  if (formData.filter.tenantId && contract.tenantId !== formData.filter.tenantId) return false;
                  if (formData.filter.status && contract.status !== formData.filter.status) return false;
                  return true;
                });
                setFilteredContracts(filtered);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              查询
            </button>
            <button
              onClick={() => {
                // 导出逻辑
                const csvContent = [
                  ['序号', '合同编号', '房源房号', '租户', '开始日期', '结束日期', '月租金', '状态'].join(','),
                  ...filteredContracts.map((contract, index) => {
                    const property = properties.find(p => p.id === contract.propertyId);
                    const tenant = tenants.find(t => t.id === contract.tenantId);
                    return [
                      index + 1,
                      contract.contractNumber,
                      property?.name || '未分配',
                      tenant?.name || '未分配',
                      contract.startDate,
                      contract.endDate,
                      contract.monthlyRent,
                      contract.status
                    ].join(',');
                  })
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `合同列表-${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              导出
            </button>
          </div>
        </div>
      </div>

      {/* 合同列表 */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200">
        </div>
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
            {filteredContracts.map((contract, index) => {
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
                      className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleOpenPreviewModal(contract)}
                      className="px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded-md hover:bg-purple-200 transition-colors mr-1"
                    >
                      预览
                    </button>
                    <button
                      onClick={() => handleRenewContract(contract)}
                      className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors mr-1"
                    >
                      续约
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(contract.id)}
                        className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                      >
                        删除
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredContracts.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                  没有找到符合条件的合同
                </td>
              </tr>
            )}
          </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 模态框组件 */}
      <ContractModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        editingContract={editingContract}
        formData={formData}
        onFormChange={handleChange}
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onPreviewCurrentContract={handlePreviewCurrentContract}
        properties={properties}
        tenants={tenants}
        landlords={landlords}
        meterReadings={meterReadings}
        setFormData={setFormData}
      />

      <LandlordModal
        isOpen={isLandlordModalOpen}
        onClose={handleCloseLandlordModal}
        editingLandlord={editingLandlord}
        formData={landlordFormData}
        onFormChange={handleLandlordChange}
        onSubmit={handleLandlordSubmit}
        landlords={landlords}
        onEditLandlord={handleOpenLandlordModal}
        onDeleteLandlord={handleLandlordDelete}
        isAdmin={isAdmin}
      />

      <ContractGenerateModal
        isOpen={isGenerateModalOpen}
        onClose={handleCloseGenerateModal}
        editingContract={editingContract}
        selectedTemplateId={selectedTemplateId}
        onTemplateChange={(e) => setSelectedTemplateId(e.target.value)}
        onGenerate={handleGenerateContract}
        onPreview={handlePreviewContract}
        contractTemplates={contractTemplates}
      />

      <ContractGenerateModal
        isOpen={isPreviewModalOpen}
        onClose={handleClosePreviewModal}
        editingContract={editingContract}
        selectedTemplateId={selectedTemplateId}
        onTemplateChange={(e) => setSelectedTemplateId(e.target.value)}
        onGenerate={handleGenerateContract}
        onPreview={handlePreviewContract}
        contractTemplates={contractTemplates}
        previewContent={previewContent}
      />

      <ContractGenerateModal
        isOpen={isCurrentPreviewModalOpen}
        onClose={handleCloseCurrentPreviewModal}
        isPreview
        editingContract={editingContract}
        selectedTemplateId={formData.templateId}
        onTemplateChange={() => {}}
        onGenerate={() => {}}
        onPreview={() => {}}
        contractTemplates={contractTemplates}
        currentPreviewContent={currentPreviewContent}
        onDownloadCurrentPreview={handleDownloadCurrentPreview}
      />
    </div>
  );
};

export default Contracts;