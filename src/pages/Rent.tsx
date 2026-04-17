import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import RentRecordModal from '@/pages/Rent/components/modals/RentRecordModal';
import UtilityBillModal from '@/pages/Rent/components/modals/UtilityBillModal';
import RentReceiptModal from '@/pages/Rent/components/modals/RentReceiptModal';
import { ReceiptDetailModal, ReceiptVoucherModal, UtilityDetailModal, UtilityVoucherModal } from '@/pages/Rent/components/modals/DetailModals';
import { handleChange, handleOpenModal, initialFormData, FormData } from '@/pages/Rent/utils/handlers';
import RentRecords from '@/pages/Rent/components/RentRecords';
import UtilityBills from '@/pages/Rent/components/UtilityBills';
import RentReceipts from '@/pages/Rent/components/RentReceipts';

const Rent: React.FC = () => {
  const { 
    rentRecords, 
    utilityBills, 
    rentReceipts, 
    properties, 
    tenants, 
    contracts,
    meterReadings,
    addRentRecord, 
    updateRentRecord, 
    deleteRentRecord,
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
    return saved || 'records';
  });

  useEffect(() => {
    localStorage.setItem('rent-active-tab', activeTab);
  }, [activeTab]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'rent' | 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher'>('rent');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [filteredReceipts, setFilteredReceipts] = useState<any[]>([]);

  // 当切换到租金记录标签时，默认显示全部已支付的记录
  useEffect(() => {
    if (activeTab === 'records') {
      const allPaidReceipts = rentReceipts.filter(receipt => receipt.status === '已支付')
        .sort((a, b) => b.paymentDate ? b.paymentDate.localeCompare(a.paymentDate || '') : -1);
      setFilteredReceipts(allPaidReceipts);
    }
  }, [activeTab, rentReceipts]);

  const handleOpenModalWrapper = (type: 'rent' | 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher', item: any = null) => {
    handleOpenModal(type, item, setModalType, setEditingItem, setFormData);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChangeWrapper = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (modalType === 'rent' || modalType === 'utility' || modalType === 'receipt') {
      handleChange(e, formData, setFormData, modalType, properties, tenants, contracts, utilityBills, meterReadings);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'rent') {
      if (editingItem) {
        updateRentRecord(editingItem.id, formData.rent);
      } else {
        addRentRecord(formData.rent);
      }
    } else if (modalType === 'utility') {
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
      };
      if (editingItem) {
        updateRentReceipt(editingItem.id, receiptData);
      } else {
        addRentReceipt(receiptData);
      }
      
      // 如果状态为已支付，自动创建或更新租金记录
      if (formData.receipt.status === '已支付') {
        // 检查是否已存在对应的租金记录
        const existingRecord = rentRecords.find(
          r => r.propertyId === formData.receipt.propertyId && r.month === formData.receipt.period
        );
        
        const rentRecordData = {
          tenantId: formData.receipt.tenantId,
          propertyId: formData.receipt.propertyId,
          amount: formData.receipt.totalAmount,
          dueDate: '',
          paymentDate: formData.receipt.paymentDate || new Date().toISOString().split('T')[0],
          status: '已支付',
          month: formData.receipt.period,
        };
        
        if (existingRecord) {
          updateRentRecord(existingRecord.id, rentRecordData);
        } else {
          addRentRecord(rentRecordData);
        }
      }
    }

    setIsModalOpen(false);
  };

  const handleDelete = (type: 'rent' | 'utility' | 'receipt', id: string) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      if (type === 'rent') {
        deleteRentRecord(id);
      } else if (type === 'utility') {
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
      </div>

      {/* 标签页导航 */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('records')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'records' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              租金记录
            </button>
            <button
              onClick={() => setActiveTab('receipt')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'receipt' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              房租收款通知单
            </button>
            <button
              onClick={() => setActiveTab('utility')}
              className={`px-6 py-4 border-b-2 font-medium text-sm ${activeTab === 'utility' ? 'border-blue-900 text-blue-900' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
            >
              水电账单
            </button>
          </nav>
        </div>

        {/* 标签页内容 */}
        <div className="p-6">
          {/* 租金记录 */}
          {activeTab === 'records' && (
            <RentRecords
              rentReceipts={rentReceipts}
              tenants={tenants}
              properties={properties}
              formData={formData}
              filteredReceipts={filteredReceipts}
              setFormData={setFormData}
              handleOpenModal={handleOpenModalWrapper}
            />
          )}

          {/* 水电账单 */}
          {activeTab === 'utility' && (
            <UtilityBills
              utilityBills={utilityBills}
              tenants={tenants}
              properties={properties}
              isAdmin={isAdmin}
              handleOpenModal={handleOpenModalWrapper}
              handleDelete={handleDelete}
            />
          )}

          {/* 房租收款通知单 */}
          {activeTab === 'receipt' && (
            <RentReceipts
              rentReceipts={rentReceipts}
              tenants={tenants}
              handleOpenModal={handleOpenModalWrapper}
            />
          )}
        </div>
      </div>

      {/* 模态框 */}
      {isModalOpen && modalType === 'rent' && (
        <RentRecordModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          formData={formData.rent}
          onFormChange={handleChangeWrapper}
          tenants={tenants}
          properties={properties}
          editingItem={editingItem}
        />
      )}

      {isModalOpen && modalType === 'utility' && (
        <UtilityBillModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
          formData={formData.utility}
          onFormChange={handleChangeWrapper}
          properties={properties}
          tenants={tenants}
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
        />
      )}

      {isModalOpen && modalType === 'receipt-voucher' && (
        <ReceiptVoucherModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingItem={editingItem}
          tenants={tenants}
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