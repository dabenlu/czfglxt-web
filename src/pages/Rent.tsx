import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import UtilityBillModal from '@/pages/Rent/components/modals/UtilityBillModal';
import RentReceiptModal from '@/pages/Rent/components/modals/RentReceiptModal';
import { ReceiptDetailModal, ReceiptVoucherModal, UtilityDetailModal, UtilityVoucherModal } from '@/pages/Rent/components/modals/DetailModals';
import { handleChange, handleOpenModal, initialFormData, FormData } from '@/pages/Rent/utils/handlers';
import UtilityBills from '@/pages/Rent/components/UtilityBills';
import RentReceipts from '@/pages/Rent/components/RentReceipts';

const Rent: React.FC = () => {
  const { 
    utilityBills, 
    rentReceipts, 
    properties, 
    tenants, 
    contracts,
    meterReadings,
    addUtilityBill,
    updateUtilityBill,
    deleteUtilityBill,
    addRentReceipt,
    updateRentReceipt,
    deleteRentReceipt
  } = useAppStore();
  const { isAdmin } = useAuthStore();

  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('rent-active-tab');
    // 如果保存的是'records'，改为'utility'
    return (saved === 'records' ? 'utility' : saved) || 'utility';
  });

  useEffect(() => {
    localStorage.setItem('rent-active-tab', activeTab);
  }, [activeTab]);

  // 初始化筛选数据
  useEffect(() => {
    const getBillDate = (bill: any) => bill.billDate || bill.issueDate || bill.startDate || '';

    if (activeTab === 'utility') {
      // 初始化水电账单数据（创建副本避免修改原数组，按账单日期降序排序，最新日期在前）
      setFilteredUtilityBills([...utilityBills].sort((a, b) => {
        const dateA = getBillDate(a);
        const dateB = getBillDate(b);
        return dateB.localeCompare(dateA);
      }));
    } else if (activeTab === 'receipt') {
      // 初始化房租账单数据（创建副本避免修改原数组，按账单日期降序排序，最新日期在前）
      setFilteredReceipts([...rentReceipts].sort((a, b) => {
        const dateA = getBillDate(a);
        const dateB = getBillDate(b);
        return dateB.localeCompare(dateA);
      }));
    }
  }, [activeTab, utilityBills, rentReceipts]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher'>('utility');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [filteredReceipts, setFilteredReceipts] = useState<any[]>([]);
  const [filteredUtilityBills, setFilteredUtilityBills] = useState<any[]>([]);



  const handleOpenModalWrapper = (type: 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher', item: any = null) => {
    handleOpenModal(type, item, setModalType, setEditingItem, setFormData);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChangeWrapper = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (modalType === 'utility' || modalType === 'receipt') {
      handleChange(e, formData, setFormData, modalType, properties, tenants, contracts, utilityBills, meterReadings);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'utility') {
      if (editingItem) {
        updateUtilityBill(editingItem.id, formData.utility);
      } else {
        addUtilityBill(formData.utility);
      }
    } else if (modalType === 'receipt') {
      const receiptData = {
        ...formData.receipt,
        month: formData.receipt.period,
        periodType: formData.receipt.periodType as 'monthly' | 'quarterly' | 'halfYearly' | 'yearly',
        startDate: formData.receipt.startDate,
        endDate: formData.receipt.endDate,
        billDate: formData.receipt.billDate,
      };
      if (editingItem) {
        updateRentReceipt(editingItem.id, receiptData);
      } else {
        addRentReceipt(receiptData);
      }
    }

    setIsModalOpen(false);
  };

  const handleDelete = (type: 'utility' | 'receipt', id: string) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      if (type === 'utility') {
        deleteUtilityBill(id);
      } else if (type === 'receipt') {
        deleteRentReceipt(id);
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">租金管理</h1>
          <p className="text-gray-600">管理租金收支和水电费</p>
        </div>
        {activeTab === 'utility' && (
          <button
            onClick={() => handleOpenModalWrapper('utility', null)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            添加账单
          </button>
        )}
        {activeTab === 'receipt' && (
          <button
            onClick={() => handleOpenModalWrapper('receipt', null)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            生成账单
          </button>
        )}
      </div>

      {/* 标签页导航 */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('utility')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'utility' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              水电账单
            </button>
            <button
              onClick={() => setActiveTab('receipt')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'receipt' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              房租账单
            </button>
          </nav>
        </div>

        {/* 标签页内容 */}
        <div className="p-6">


          {/* 水电账单 */}
          {activeTab === 'utility' && (
            <UtilityBills
              utilityBills={utilityBills}
              tenants={tenants}
              properties={properties}
              isAdmin={isAdmin}
              formData={formData}
              filteredUtilityBills={filteredUtilityBills}
              setFilteredUtilityBills={setFilteredUtilityBills}
              setFormData={setFormData}
              handleOpenModal={handleOpenModalWrapper}
            />
          )}

          {/* 房租账单 */}
          {activeTab === 'receipt' && (
            <RentReceipts
              rentReceipts={rentReceipts}
              tenants={tenants}
              properties={properties}
              formData={formData}
              filteredReceipts={filteredReceipts}
              setFilteredReceipts={setFilteredReceipts}
              setFormData={setFormData}
              handleOpenModal={handleOpenModalWrapper}
            />
          )}
        </div>
      </div>

      {/* 模态框 */}
      {isModalOpen && modalType === 'utility' && (
        <UtilityBillModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          formData={formData.utility}
          onFormChange={handleChangeWrapper}
          properties={properties}
          tenants={tenants}
          contracts={contracts}
        />
      )}

      {isModalOpen && modalType === 'receipt' && (
        <RentReceiptModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          formData={formData.receipt}
          onFormChange={handleChangeWrapper}
          properties={properties}
          tenants={tenants}
          contracts={contracts}
        />
      )}

      {isModalOpen && modalType === 'receipt-detail' && (
        <ReceiptDetailModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingItem={editingItem}
          tenants={tenants}
          properties={properties}
        />
      )}

      {isModalOpen && modalType === 'receipt-voucher' && (
        <ReceiptVoucherModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingItem={editingItem}
          tenants={tenants}
          properties={properties}
          rentReceipts={rentReceipts}
        />
      )}

      {isModalOpen && modalType === 'utility-detail' && (
        <UtilityDetailModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingItem={editingItem}
          tenants={tenants}
          properties={properties}
        />
      )}

      {isModalOpen && modalType === 'utility-voucher' && (
        <UtilityVoucherModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingItem={editingItem}
          tenants={tenants}
          properties={properties}
          utilityBills={utilityBills}
        />
      )}
    </div>
  );
};

export default Rent;