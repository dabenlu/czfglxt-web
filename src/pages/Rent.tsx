import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2, Search, BarChart2, Calculator, FileText, Receipt } from 'lucide-react';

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
  const [formData, setFormData] = useState({
    // 筛选条件
    filter: {
      propertyId: '',
      tenantId: '',
      startMonth: '',
      endMonth: '',
    },
    // 租金记录
    rent: {
      tenantId: '',
      propertyId: '',
      amount: 0,
      dueDate: '',
      paymentDate: '',
      status: '未支付',
      month: '',
    },
    // 水电费账单
    utility: {
      propertyId: '',
      tenantId: '',
      contractId: '',
      period: '',
      startDate: '',
      endDate: '',
      previousWaterMeter: 0,
      currentWaterMeter: 0,
      previousElectricityMeter: 0,
      currentElectricityMeter: 0,
      electricityUsage: 0,
      waterUsage: 0,
      electricityRate: 1,
      waterRate: 5,
      electricityAmount: 0,
      waterAmount: 0,
      totalAmount: 0,
      status: '未支付',
      dueDate: '',
      paymentDate: '',
    },
    // 房租缴费单
    receipt: {
      propertyId: '',
      tenantId: '',
      contractId: '',
      periodType: 'monthly', // monthly, quarterly, halfYearly, yearly
      period: '',
      propertyNumber: '',
      rentAmount: 0,
      waterUsage: 0,
      waterRate: 5,
      waterAmount: 0,
      electricityUsage: 0,
      electricityRate: 1,
      electricityAmount: 0,
      internetAmount: 0,
      sanitationAmount: 0,
      propertyFeeAmount: 0,
      totalAmount: 0,
      status: '未支付',
      issueDate: '',
      paymentDate: '',
    },

  });
  const [filteredReceipts, setFilteredReceipts] = useState<any[]>([]);

  // 当切换到租金记录标签时，默认显示全部已支付的记录
  useEffect(() => {
    if (activeTab === 'records') {
      const allPaidReceipts = rentReceipts.filter(receipt => receipt.status === '已支付')
        .sort((a, b) => b.month.localeCompare(a.month));
      setFilteredReceipts(allPaidReceipts);
    }
  }, [activeTab, rentReceipts]);



  // 生成月份选项
  const generateMonthOptions = () => {
    const options = [];
    const today = new Date();
    for (let i = 0; i < 24; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      options.push(`${year}-${month}`);
    }
    return options;
  };

  // 转换月份格式为中文格式
  const formatMonthToChinese = (monthStr: string) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    return `${year}年${parseInt(month)}月份`;
  };

  // 转换周期格式为中文格式
  const formatPeriodToChinese = (periodType: string, period: string) => {
    if (!period) return '';
    // 检查period是否已经是中文格式
    if (period.includes('年') && (period.includes('月') || period.includes('季度') || period.includes('半年'))) {
      return period;
    }
    switch (periodType) {
      case 'monthly':
        return formatMonthToChinese(period);
      case 'quarterly':
        const [qYear, qQuarter] = period.split('-Q');
        if (qQuarter && !isNaN(parseInt(qQuarter))) {
          return `${qYear}年第${qQuarter}季度`;
        } else {
          return period;
        }
      case 'halfYearly':
        const [hYear, hHalf] = period.split('-H');
        if (hHalf && !isNaN(parseInt(hHalf))) {
          return `${hYear}年第${hHalf}半年`;
        } else {
          return period;
        }
      case 'yearly':
        if (!isNaN(parseInt(period))) {
          return `${period}年`;
        } else {
          return period;
        }
      default:
        return period;
    }
  };

  const handleOpenModal = (type: 'rent' | 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher', item: any = null) => {
    setModalType(type);
    if (item) {
      setEditingItem(item);
      if (type === 'rent') {
        setFormData(prev => ({
          ...prev,
          rent: {
            tenantId: item.tenantId,
            propertyId: item.propertyId,
            amount: item.amount,
            dueDate: item.dueDate,
            paymentDate: item.paymentDate,
            status: item.status,
            month: item.month || '',
          },
        }));
      } else if (type === 'utility') {
        setFormData(prev => ({
          ...prev,
          utility: {
            propertyId: item.propertyId,
            tenantId: item.tenantId,
            contractId: item.contractId,
            period: item.period,
            startDate: item.startDate || '',
            endDate: item.endDate || '',
            previousWaterMeter: item.previousWaterMeter || 0,
            currentWaterMeter: item.currentWaterMeter || 0,
            previousElectricityMeter: item.previousElectricityMeter || 0,
            currentElectricityMeter: item.currentElectricityMeter || 0,
            electricityUsage: item.electricityUsage,
            waterUsage: item.waterUsage,
            electricityRate: item.electricityRate,
            waterRate: item.waterRate,
            electricityAmount: item.electricityAmount,
            waterAmount: item.waterAmount,
            totalAmount: item.totalAmount,
            status: item.status,
            dueDate: item.dueDate || '',
            paymentDate: item.paymentDate,
          },
        }));
      } else if (type === 'receipt') {
        setFormData(prev => ({
          ...prev,
          receipt: {
            propertyId: item.propertyId,
            tenantId: item.tenantId,
            contractId: item.contractId,
            periodType: (item as any).periodType || 'monthly',
            period: (item as any).period || item.month,
            propertyNumber: item.propertyNumber,
            rentAmount: item.rentAmount,
            waterUsage: item.waterUsage || 0,
            waterRate: (item as any).waterRate || 5,
            waterAmount: item.waterAmount,
            electricityUsage: item.electricityUsage || 0,
            electricityRate: (item as any).electricityRate || 1,
            electricityAmount: item.electricityAmount,
            internetAmount: item.internetAmount || 0,
            sanitationAmount: item.sanitationAmount || 0,
            propertyFeeAmount: item.propertyFeeAmount || 0,
            totalAmount: item.totalAmount,
            status: item.status,
            issueDate: item.issueDate,
            paymentDate: item.paymentDate,
          },
        }));
      }
    } else {
      setEditingItem(null);
      if (type === 'rent') {
        setFormData(prev => ({
          ...prev,
          rent: {
            tenantId: '',
            propertyId: '',
            amount: 0,
            dueDate: '',
            paymentDate: '',
            status: '未支付',
            month: '',
          },
        }));
      } else if (type === 'utility') {
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        // 当月1日
        const startDate = new Date(currentYear, currentMonth, 1).toISOString().split('T')[0];
        // 当月最后一天
        const endDate = new Date(currentYear, currentMonth + 1, 0).toISOString().split('T')[0];
        
        setFormData(prev => ({
          ...prev,
          utility: {
            propertyId: '',
            tenantId: '',
            contractId: '',
            period: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`,
            startDate: startDate,
            endDate: endDate,
            previousWaterMeter: 0,
            currentWaterMeter: 0,
            previousElectricityMeter: 0,
            currentElectricityMeter: 0,
            electricityUsage: 0,
            waterUsage: 0,
            electricityRate: 1,
            waterRate: 5,
            electricityAmount: 0,
            waterAmount: 0,
            totalAmount: 0,
            status: '未支付',
            dueDate: '',
            paymentDate: '',
          },
        }));
      } else if (type === 'receipt') {
        const today = new Date();
        const defaultPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
        setFormData(prev => ({
          ...prev,
          receipt: {
            propertyId: '',
            tenantId: '',
            contractId: '',
            periodType: 'monthly',
            period: defaultPeriod,
            propertyNumber: '',
            rentAmount: 0,
            waterUsage: 0,
            waterRate: 5,
            waterAmount: 0,
            electricityUsage: 0,
            electricityRate: 1,
            electricityAmount: 0,
            internetAmount: 0,
            sanitationAmount: 0,
            propertyFeeAmount: 0,
            totalAmount: 0,
            status: '未支付',
            issueDate: '',
            paymentDate: '',
          },
        }));
      }
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (modalType === 'rent') {
      setFormData(prev => ({
        ...prev,
        rent: {
          ...prev.rent,
          [name]: name === 'amount' ? parseFloat(value) : value
        },
      }));
    } else if (modalType === 'utility') {
          setFormData(prev => {
            let newUtility = {
              ...prev.utility,
              [name]: name === 'electricityUsage' || name === 'waterUsage' || name === 'electricityRate' || name === 'waterRate' || name === 'electricityAmount' || name === 'waterAmount' || name === 'totalAmount' || name === 'previousWaterMeter' || name === 'currentWaterMeter' || name === 'previousElectricityMeter' || name === 'currentElectricityMeter' ? parseFloat(value) : value
            };
            
            // 选择房号时自动填充租户和合同信息
            if (name === 'propertyId' && value) {
              const property = properties.find(p => p.id === value);
              const tenant = tenants.find(t => t.propertyId === value);
              const contract = contracts.find(c => c.propertyId === value && c.status === '有效');
              
              if (tenant) {
                newUtility.tenantId = tenant.id;
              }
              if (contract) {
                newUtility.contractId = contract.id;
              }
              
              // 自动填充上期水表和上期电表（使用上次的水电账单）
              const previousBills = utilityBills
                .filter(b => b.propertyId === value)
                .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
              
              if (previousBills.length > 0) {
                const lastBill = previousBills[0];
                newUtility.previousWaterMeter = lastBill.currentWaterMeter;
                newUtility.previousElectricityMeter = lastBill.currentElectricityMeter;
              }
              
              // 自动填充本期水表和本期电表（使用最近的抄表记录）
              const waterMeterReadings = meterReadings
                .filter(r => r.propertyId === value && r.meterType === 'water')
                .sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
              
              const electricityMeterReadings = meterReadings
                .filter(r => r.propertyId === value && r.meterType === 'electricity')
                .sort((a, b) => new Date(b.readingDate).getTime() - new Date(a.readingDate).getTime());
              
              if (waterMeterReadings.length > 0) {
                newUtility.currentWaterMeter = waterMeterReadings[0].readingValue;
              }
              if (electricityMeterReadings.length > 0) {
                newUtility.currentElectricityMeter = electricityMeterReadings[0].readingValue;
              }
            }
            
            // 自动计算使用量
            if (name === 'currentWaterMeter' || name === 'previousWaterMeter') {
              newUtility.waterUsage = newUtility.currentWaterMeter - newUtility.previousWaterMeter;
            }
            if (name === 'currentElectricityMeter' || name === 'previousElectricityMeter') {
              newUtility.electricityUsage = newUtility.currentElectricityMeter - newUtility.previousElectricityMeter;
            }
            
            // 自动计算金额
            if (name === 'electricityUsage' || name === 'electricityRate' || name === 'currentElectricityMeter' || name === 'previousElectricityMeter') {
              newUtility.electricityAmount = newUtility.electricityUsage * newUtility.electricityRate;
              newUtility.totalAmount = newUtility.electricityAmount + newUtility.waterAmount;
            } else if (name === 'waterUsage' || name === 'waterRate' || name === 'currentWaterMeter' || name === 'previousWaterMeter') {
              newUtility.waterAmount = newUtility.waterUsage * newUtility.waterRate;
              newUtility.totalAmount = newUtility.electricityAmount + newUtility.waterAmount;
            }
            
            return {
              ...prev,
              utility: newUtility,
            };
          });
        } else if (modalType === 'receipt') {
      setFormData(prev => {
        let newReceipt = {
          ...prev.receipt,
          [name]: name === 'rentAmount' || name === 'waterUsage' || name === 'waterRate' || name === 'waterAmount' || name === 'electricityUsage' || name === 'electricityRate' || name === 'electricityAmount' || name === 'internetAmount' || name === 'sanitationAmount' || name === 'propertyFeeAmount' || name === 'totalAmount' ? parseFloat(value) : value
        };
        
        // 选择房号时自动填充信息
                        if (name === 'propertyId' && value) {
                          const property = properties.find(p => p.id === value);
                          const tenant = tenants.find(t => t.propertyId === value);
                          const contract = contracts.find(c => c.propertyId === value);
                          
                          if (tenant) {
                            newReceipt.tenantId = tenant.id;
                          }
                          if (contract) {
                            newReceipt.contractId = contract.id;
                            // 根据合同的支付周期设置支付周期
                            switch (contract.paymentCycle) {
                              case '月付':
                                newReceipt.periodType = 'monthly';
                                break;
                              case '季度付':
                                newReceipt.periodType = 'quarterly';
                                break;
                              case '半年付':
                                newReceipt.periodType = 'halfYearly';
                                break;
                              case '年付':
                                newReceipt.periodType = 'yearly';
                                break;
                              default:
                                newReceipt.periodType = 'monthly';
                            }
                            // 根据支付周期计算租金
                            switch (newReceipt.periodType) {
                              case 'monthly':
                                newReceipt.rentAmount = contract.monthlyRent;
                                break;
                              case 'quarterly':
                                newReceipt.rentAmount = contract.monthlyRent * 3;
                                break;
                              case 'halfYearly':
                                newReceipt.rentAmount = contract.monthlyRent * 6;
                                break;
                              case 'yearly':
                                newReceipt.rentAmount = contract.monthlyRent * 12;
                                break;
                            }
                          }
                          // 即使没有合同，也自动填充房号
                          if (property) {
                            const propertyNumber = property.name.split(' ')[1] || '';
                            newReceipt.propertyNumber = propertyNumber;
                          }
                          
                          // 如果已选择周期，自动填充水电费
                          if (newReceipt.period) {
                            // 对于非月付周期，需要累加多个月的水电费
                            if (newReceipt.periodType === 'monthly') {
                              const utilityBill = utilityBills.find(b => b.propertyId === value && b.period === newReceipt.period);
                              if (utilityBill) {
                                newReceipt.waterUsage = utilityBill.waterUsage;
                                newReceipt.waterAmount = utilityBill.waterAmount;
                                newReceipt.electricityUsage = utilityBill.electricityUsage;
                                newReceipt.electricityAmount = utilityBill.electricityAmount;
                              }
                            } else if (newReceipt.periodType === 'quarterly') {
                              // 季度付：累加该季度三个月的水电费
                              const [year, quarter] = newReceipt.period.split('-Q');
                              const quarterStartMonth = (parseInt(quarter) - 1) * 3 + 1;
                              let totalWaterUsage = 0;
                              let totalWaterAmount = 0;
                              let totalElectricityUsage = 0;
                              let totalElectricityAmount = 0;
                              
                              for (let i = 0; i < 3; i++) {
                                const month = String(quarterStartMonth + i).padStart(2, '0');
                                const period = `${year}-${month}`;
                                const utilityBill = utilityBills.find(b => b.propertyId === value && b.period === period);
                                if (utilityBill) {
                                  totalWaterUsage += utilityBill.waterUsage;
                                  totalWaterAmount += utilityBill.waterAmount;
                                  totalElectricityUsage += utilityBill.electricityUsage;
                                  totalElectricityAmount += utilityBill.electricityAmount;
                                }
                              }
                              
                              newReceipt.waterUsage = totalWaterUsage;
                              newReceipt.waterAmount = totalWaterAmount;
                              newReceipt.electricityUsage = totalElectricityUsage;
                              newReceipt.electricityAmount = totalElectricityAmount;
                            } else if (newReceipt.periodType === 'halfYearly') {
                              // 半年付：累加该半年六个月的水电费
                              const [year, half] = newReceipt.period.split('-H');
                              const halfStartMonth = half === '1' ? 1 : 7;
                              let totalWaterUsage = 0;
                              let totalWaterAmount = 0;
                              let totalElectricityUsage = 0;
                              let totalElectricityAmount = 0;
                              
                              for (let i = 0; i < 6; i++) {
                                const month = String(halfStartMonth + i).padStart(2, '0');
                                const period = `${year}-${month}`;
                                const utilityBill = utilityBills.find(b => b.propertyId === value && b.period === period);
                                if (utilityBill) {
                                  totalWaterUsage += utilityBill.waterUsage;
                                  totalWaterAmount += utilityBill.waterAmount;
                                  totalElectricityUsage += utilityBill.electricityUsage;
                                  totalElectricityAmount += utilityBill.electricityAmount;
                                }
                              }
                              
                              newReceipt.waterUsage = totalWaterUsage;
                              newReceipt.waterAmount = totalWaterAmount;
                              newReceipt.electricityUsage = totalElectricityUsage;
                              newReceipt.electricityAmount = totalElectricityAmount;
                            } else if (newReceipt.periodType === 'yearly') {
                              // 年付：累加该年十二个月的水电费
                              const year = newReceipt.period;
                              let totalWaterUsage = 0;
                              let totalWaterAmount = 0;
                              let totalElectricityUsage = 0;
                              let totalElectricityAmount = 0;
                              
                              for (let i = 1; i <= 12; i++) {
                                const month = String(i).padStart(2, '0');
                                const period = `${year}-${month}`;
                                const utilityBill = utilityBills.find(b => b.propertyId === value && b.period === period);
                                if (utilityBill) {
                                  totalWaterUsage += utilityBill.waterUsage;
                                  totalWaterAmount += utilityBill.waterAmount;
                                  totalElectricityUsage += utilityBill.electricityUsage;
                                  totalElectricityAmount += utilityBill.electricityAmount;
                                }
                              }
                              
                              newReceipt.waterUsage = totalWaterUsage;
                              newReceipt.waterAmount = totalWaterAmount;
                              newReceipt.electricityUsage = totalElectricityUsage;
                              newReceipt.electricityAmount = totalElectricityAmount;
                            }
                          }
          
          // 重新计算总金额
          newReceipt.totalAmount = newReceipt.rentAmount + newReceipt.waterAmount + newReceipt.electricityAmount + newReceipt.internetAmount + newReceipt.sanitationAmount + newReceipt.propertyFeeAmount;
        }
        
        // 选择周期时自动填充水电费
                        if (name === 'period' && value && newReceipt.propertyId) {
                          // 对于非月付周期，需要累加多个月的水电费
                          if (newReceipt.periodType === 'monthly') {
                            const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === value);
                            if (utilityBill) {
                              newReceipt.waterUsage = utilityBill.waterUsage;
                              newReceipt.waterAmount = utilityBill.waterAmount;
                              newReceipt.electricityUsage = utilityBill.electricityUsage;
                              newReceipt.electricityAmount = utilityBill.electricityAmount;
                            }
                          } else if (newReceipt.periodType === 'quarterly') {
                            // 季度付：累加该季度三个月的水电费
                            const [year, quarter] = value.split('-Q');
                            const quarterStartMonth = (parseInt(quarter) - 1) * 3 + 1;
                            let totalWaterUsage = 0;
                            let totalWaterAmount = 0;
                            let totalElectricityUsage = 0;
                            let totalElectricityAmount = 0;
                            
                            for (let i = 0; i < 3; i++) {
                              const month = String(quarterStartMonth + i).padStart(2, '0');
                              const period = `${year}-${month}`;
                              const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                              if (utilityBill) {
                                totalWaterUsage += utilityBill.waterUsage;
                                totalWaterAmount += utilityBill.waterAmount;
                                totalElectricityUsage += utilityBill.electricityUsage;
                                totalElectricityAmount += utilityBill.electricityAmount;
                              }
                            }
                            
                            newReceipt.waterUsage = totalWaterUsage;
                            newReceipt.waterAmount = totalWaterAmount;
                            newReceipt.electricityUsage = totalElectricityUsage;
                            newReceipt.electricityAmount = totalElectricityAmount;
                          } else if (newReceipt.periodType === 'halfYearly') {
                            // 半年付：累加该半年六个月的水电费
                            const [year, half] = value.split('-H');
                            const halfStartMonth = half === '1' ? 1 : 7;
                            let totalWaterUsage = 0;
                            let totalWaterAmount = 0;
                            let totalElectricityUsage = 0;
                            let totalElectricityAmount = 0;
                            
                            for (let i = 0; i < 6; i++) {
                              const month = String(halfStartMonth + i).padStart(2, '0');
                              const period = `${year}-${month}`;
                              const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                              if (utilityBill) {
                                totalWaterUsage += utilityBill.waterUsage;
                                totalWaterAmount += utilityBill.waterAmount;
                                totalElectricityUsage += utilityBill.electricityUsage;
                                totalElectricityAmount += utilityBill.electricityAmount;
                              }
                            }
                            
                            newReceipt.waterUsage = totalWaterUsage;
                            newReceipt.waterAmount = totalWaterAmount;
                            newReceipt.electricityUsage = totalElectricityUsage;
                            newReceipt.electricityAmount = totalElectricityAmount;
                          } else if (newReceipt.periodType === 'yearly') {
                            // 年付：累加该年十二个月的水电费
                            const year = value;
                            let totalWaterUsage = 0;
                            let totalWaterAmount = 0;
                            let totalElectricityUsage = 0;
                            let totalElectricityAmount = 0;
                            
                            for (let i = 1; i <= 12; i++) {
                              const month = String(i).padStart(2, '0');
                              const period = `${year}-${month}`;
                              const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                              if (utilityBill) {
                                totalWaterUsage += utilityBill.waterUsage;
                                totalWaterAmount += utilityBill.waterAmount;
                                totalElectricityUsage += utilityBill.electricityUsage;
                                totalElectricityAmount += utilityBill.electricityAmount;
                              }
                            }
                            
                            newReceipt.waterUsage = totalWaterUsage;
                            newReceipt.waterAmount = totalWaterAmount;
                            newReceipt.electricityUsage = totalElectricityUsage;
                            newReceipt.electricityAmount = totalElectricityAmount;
                          }
                          
                          // 重新计算总金额
                          newReceipt.totalAmount = newReceipt.rentAmount + newReceipt.waterAmount + newReceipt.electricityAmount + newReceipt.internetAmount + newReceipt.sanitationAmount + newReceipt.propertyFeeAmount;
                        }
        
        // 支付周期类型变更时的处理
        if (name === 'periodType' && newReceipt.propertyId) {
          const contract = contracts.find(c => c.propertyId === newReceipt.propertyId);
          if (contract) {
            // 根据新的支付周期计算租金
            switch (value) {
              case 'monthly':
                newReceipt.rentAmount = contract.monthlyRent;
                break;
              case 'quarterly':
                newReceipt.rentAmount = contract.monthlyRent * 3;
                break;
              case 'halfYearly':
                newReceipt.rentAmount = contract.monthlyRent * 6;
                break;
              case 'yearly':
                newReceipt.rentAmount = contract.monthlyRent * 12;
                break;
            }
          }
          
          // 如果已经选择了周期，重新计算水电费
          if (newReceipt.period) {
            // 对于非月付周期，需要累加多个月的水电费
            if (value === 'monthly') {
              const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === newReceipt.period);
              if (utilityBill) {
                newReceipt.waterUsage = utilityBill.waterUsage;
                newReceipt.waterAmount = utilityBill.waterAmount;
                newReceipt.electricityUsage = utilityBill.electricityUsage;
                newReceipt.electricityAmount = utilityBill.electricityAmount;
              }
            } else if (value === 'quarterly') {
              // 季度付：累加该季度三个月的水电费
              const [year, quarter] = newReceipt.period.split('-Q');
              if (year && quarter) {
                const quarterStartMonth = (parseInt(quarter) - 1) * 3 + 1;
                let totalWaterUsage = 0;
                let totalWaterAmount = 0;
                let totalElectricityUsage = 0;
                let totalElectricityAmount = 0;
                
                for (let i = 0; i < 3; i++) {
                  const month = String(quarterStartMonth + i).padStart(2, '0');
                  const period = `${year}-${month}`;
                  const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                  if (utilityBill) {
                    totalWaterUsage += utilityBill.waterUsage;
                    totalWaterAmount += utilityBill.waterAmount;
                    totalElectricityUsage += utilityBill.electricityUsage;
                    totalElectricityAmount += utilityBill.electricityAmount;
                  }
                }
                
                newReceipt.waterUsage = totalWaterUsage;
                newReceipt.waterAmount = totalWaterAmount;
                newReceipt.electricityUsage = totalElectricityUsage;
                newReceipt.electricityAmount = totalElectricityAmount;
              }
            } else if (value === 'halfYearly') {
              // 半年付：累加该半年六个月的水电费
              const [year, half] = newReceipt.period.split('-H');
              if (year && half) {
                const halfStartMonth = half === '1' ? 1 : 7;
                let totalWaterUsage = 0;
                let totalWaterAmount = 0;
                let totalElectricityUsage = 0;
                let totalElectricityAmount = 0;
                
                for (let i = 0; i < 6; i++) {
                  const month = String(halfStartMonth + i).padStart(2, '0');
                  const period = `${year}-${month}`;
                  const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                  if (utilityBill) {
                    totalWaterUsage += utilityBill.waterUsage;
                    totalWaterAmount += utilityBill.waterAmount;
                    totalElectricityUsage += utilityBill.electricityUsage;
                    totalElectricityAmount += utilityBill.electricityAmount;
                  }
                }
                
                newReceipt.waterUsage = totalWaterUsage;
                newReceipt.waterAmount = totalWaterAmount;
                newReceipt.electricityUsage = totalElectricityUsage;
                newReceipt.electricityAmount = totalElectricityAmount;
              }
            } else if (value === 'yearly') {
              // 年付：累加该年十二个月的水电费
              const year = newReceipt.period;
              if (year) {
                let totalWaterUsage = 0;
                let totalWaterAmount = 0;
                let totalElectricityUsage = 0;
                let totalElectricityAmount = 0;
                
                for (let i = 1; i <= 12; i++) {
                  const month = String(i).padStart(2, '0');
                  const period = `${year}-${month}`;
                  const utilityBill = utilityBills.find(b => b.propertyId === newReceipt.propertyId && b.period === period);
                  if (utilityBill) {
                    totalWaterUsage += utilityBill.waterUsage;
                    totalWaterAmount += utilityBill.waterAmount;
                    totalElectricityUsage += utilityBill.electricityUsage;
                    totalElectricityAmount += utilityBill.electricityAmount;
                  }
                }
                
                newReceipt.waterUsage = totalWaterUsage;
                newReceipt.waterAmount = totalWaterAmount;
                newReceipt.electricityUsage = totalElectricityUsage;
                newReceipt.electricityAmount = totalElectricityAmount;
              }
            }
          }
        }
        
        // 自动计算水费和电费
        if (name === 'waterUsage' || name === 'waterRate') {
          newReceipt.waterAmount = newReceipt.waterUsage * newReceipt.waterRate;
        } else if (name === 'electricityUsage' || name === 'electricityRate') {
          newReceipt.electricityAmount = newReceipt.electricityUsage * newReceipt.electricityRate;
        }
        
        // 自动计算合计金额
        if (name === 'rentAmount' || name === 'waterAmount' || name === 'electricityAmount' || name === 'internetAmount' || name === 'sanitationAmount' || name === 'propertyFeeAmount' || name === 'waterUsage' || name === 'waterRate' || name === 'electricityUsage' || name === 'electricityRate') {
          newReceipt.totalAmount = newReceipt.rentAmount + newReceipt.waterAmount + newReceipt.electricityAmount + newReceipt.internetAmount + newReceipt.sanitationAmount + newReceipt.propertyFeeAmount;
        }
        
        return {
          ...prev,
          receipt: newReceipt,
        };
      });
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
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">租金记录</h3>
                <p className="text-sm text-gray-500">自动从已支付的房租收款通知单中生成</p>
              </div>
              
              {/* 筛选表单 */}
              <div className="bg-white rounded-lg shadow-md p-4 mb-4">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[150px]">
                    <label htmlFor="filter-property" className="block text-sm font-medium text-gray-700 mb-1">
                      房号
                    </label>
                    <select
                      id="filter-property"
                      name="propertyId"
                      value={formData.filter.propertyId}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        filter: {
                          ...prev.filter,
                          propertyId: e.target.value
                        }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">全部</option>
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <label htmlFor="filter-tenant" className="block text-sm font-medium text-gray-700 mb-1">
                      租户
                    </label>
                    <select
                      id="filter-tenant"
                      name="tenantId"
                      value={formData.filter.tenantId}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        filter: {
                          ...prev.filter,
                          tenantId: e.target.value
                        }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">全部</option>
                      {tenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <label htmlFor="filter-start-month" className="block text-sm font-medium text-gray-700 mb-1">
                      开始月份
                    </label>
                    <select
                      id="filter-start-month"
                      name="startMonth"
                      value={formData.filter.startMonth}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        filter: {
                          ...prev.filter,
                          startMonth: e.target.value
                        }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">全部</option>
                      {generateMonthOptions().map((month) => (
                        <option key={month} value={month}>
                          {month}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <label htmlFor="filter-end-month" className="block text-sm font-medium text-gray-700 mb-1">
                      结束月份
                    </label>
                    <select
                      id="filter-end-month"
                      name="endMonth"
                      value={formData.filter.endMonth}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        filter: {
                          ...prev.filter,
                          endMonth: e.target.value
                        }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">全部</option>
                      {generateMonthOptions().map((month) => (
                        <option key={month} value={month}>
                          {month}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        // 执行查询逻辑
                        const filtered = rentReceipts.filter(receipt => {
                          if (receipt.status !== '已支付') return false;
                          if (formData.filter.propertyId && receipt.propertyId !== formData.filter.propertyId) return false;
                          if (formData.filter.tenantId && receipt.tenantId !== formData.filter.tenantId) return false;
                          if (formData.filter.startMonth && receipt.month < formData.filter.startMonth) return false;
                          if (formData.filter.endMonth && receipt.month > formData.filter.endMonth) return false;
                          return true;
                        }).sort((a, b) => b.month.localeCompare(a.month));
                        setFilteredReceipts(filtered);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      查询
                    </button>
                    <button
                      onClick={() => {
                        // 导出逻辑
                        // 使用已筛选的数据
                        
                        // 转换为CSV格式
                        const headers = ['序号', '费用期间', '租户', '房号', '租金', '水费', '电费', '上网费', '卫生费', '物业费', '合计', '支付日期'];
                        const csvContent = [
                          headers.join(','),
                          ...filteredReceipts.map((receipt, index) => {
                            const tenant = tenants.find(t => t.id === receipt.tenantId);
                            return [
                              index + 1,
                              formatPeriodToChinese((receipt as any).periodType || 'monthly', (receipt as any).period || receipt.month),
                              tenant?.name || '未分配',
                              receipt.propertyNumber,
                              receipt.rentAmount,
                              receipt.waterAmount,
                              receipt.electricityAmount,
                              (receipt as any).internetAmount || 0,
                              (receipt as any).sanitationAmount || 0,
                              (receipt as any).propertyFeeAmount || 0,
                              receipt.totalAmount,
                              receipt.paymentDate || '-'
                            ].join(',');
                          })
                        ].join('\n');
                        
                        // 下载文件
                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        const url = URL.createObjectURL(blob);
                        link.setAttribute('href', url);
                        link.setAttribute('download', `租金记录-${new Date().toISOString().split('T')[0]}.csv`);
                        link.style.visibility = 'hidden';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      导出
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        序号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        费用期间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        租户
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        房号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        租金
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        水费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        电费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        上网费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        卫生费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        物业费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        合计
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        支付日期
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredReceipts.map((receipt, index) => {
                      const tenant = tenants.find(t => t.id === receipt.tenantId);
                      const property = properties.find(p => p.id === receipt.propertyId);
                      const otherAmount = (receipt as any).internetAmount + (receipt as any).sanitationAmount + (receipt as any).propertyFeeAmount;
                      return (
                        <tr key={receipt.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatPeriodToChinese((receipt as any).periodType || 'monthly', (receipt as any).period || receipt.month)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {tenant?.name || '未分配'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {receipt.propertyNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.rentAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.waterAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.electricityAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).internetAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).sanitationAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).propertyFeeAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-900">
                            ¥{receipt.totalAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {receipt.paymentDate || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleOpenModal('receipt-detail', receipt)}
                              className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                            >
                              查看
                            </button>
                            <button
                              onClick={() => handleOpenModal('receipt-voucher', receipt)}
                              className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors"
                            >
                              凭证
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {/* 合计行 */}
                    {filteredReceipts.length > 0 && (
                      <tr className="bg-gray-50 font-semibold">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan={1}>
                          合计
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan={2}>
                          
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan={1}></td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + receipt.rentAmount, 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + receipt.waterAmount, 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + receipt.electricityAmount, 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + ((receipt as any).internetAmount || 0), 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + ((receipt as any).sanitationAmount || 0), 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + ((receipt as any).propertyFeeAmount || 0), 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-900">
                          ¥{filteredReceipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" colSpan={1}>
                          共 {filteredReceipts.length} 条记录
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 水电账单 */}
          {activeTab === 'utility' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">水电账单</h3>
                <button
                  onClick={() => handleOpenModal('utility')}
                  className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
                >
                  <Plus size={18} className="mr-2" />
                  添加账单
                </button>
              </div>
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        序号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        租户
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        房号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        计费周期
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        用电量 (度)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        用水量 (吨)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        电费金额
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        水费金额
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        总金额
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
                    {utilityBills.map((bill, index) => {
                      const tenant = tenants.find(t => t.id === bill.tenantId);
                      const property = properties.find(p => p.id === bill.propertyId);
                      return (
                        <tr key={bill.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {tenant?.name || '未分配'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {property?.name || '未分配'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {bill.startDate} 至 {bill.endDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {bill.electricityUsage}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {bill.waterUsage}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{bill.electricityAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{bill.waterAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{bill.totalAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.status === '已支付' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {bill.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleOpenModal('utility-detail', bill)}
                              className="text-green-600 hover:text-green-900 mr-3"
                              title="查看详情"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m12 16 4-4-4-4"/></svg>
                            </button>
                            {bill.status === '已支付' && (
                              <button
                                onClick={() => handleOpenModal('utility-voucher', bill)}
                                className="text-purple-600 hover:text-purple-900 mr-3"
                                title="支付凭证"
                              >
                                <Receipt size={18} />
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenModal('utility', bill)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                              title="编辑"
                            >
                              <Edit size={18} />
                            </button>
                            {isAdmin() && (
                              <button
                                onClick={() => handleDelete('utility', bill.id)}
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
          )}

          {/* 房租收款通知单 */}
          {activeTab === 'receipt' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">房租收款通知单</h3>
                <button
                  onClick={() => handleOpenModal('receipt')}
                  className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
                >
                  <Plus size={18} className="mr-2" />
                  生成收款单
                </button>
              </div>
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        序号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        费用期间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        房号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        租户
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        租金
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        自来水费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        电费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        上网费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        卫生费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        物业费
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        合计
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        付款状态
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rentReceipts.map((receipt, index) => {
                      const tenant = tenants.find(t => t.id === receipt.tenantId);
                      return (
                        <tr key={receipt.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {formatPeriodToChinese((receipt as any).periodType || 'monthly', (receipt as any).period || receipt.month)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {receipt.propertyNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {tenant?.name || '未分配'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.rentAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.waterAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{receipt.electricityAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).internetAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).sanitationAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ¥{(receipt as any).propertyFeeAmount || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-900">
                            ¥{receipt.totalAmount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${receipt.status === '已支付' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {receipt.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleOpenModal('receipt-detail', receipt)}
                              className="text-green-600 hover:text-green-900 mr-3"
                              title="查看详情"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m12 16 4-4-4-4"/></svg>
                            </button>
                            {receipt.status === '已支付' && (
                              <button
                                onClick={() => handleOpenModal('receipt-voucher', receipt)}
                                className="text-purple-600 hover:text-purple-900 mr-3"
                                title="收款凭证"
                              >
                                <Receipt size={18} />
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenModal('receipt', receipt)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                              title="编辑"
                            >
                              <Edit size={18} />
                            </button>
                            {isAdmin() && (
                              <button
                                onClick={() => handleDelete('receipt', receipt.id)}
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
          )}




        </div>
      </div>

      {/* 模态框 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          {/* 收款单详情 */}
          {modalType === 'receipt-detail' && editingItem && (
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">房租收款通知单</h3>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                  ×
                </button>
              </div>
              <div className="border-2 border-gray-200 rounded-lg p-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-blue-900">房租收款通知单</h2>
                  <p className="text-gray-600 mt-2">
                    费用期间：
                    {formatPeriodToChinese((editingItem as any).periodType || 'monthly', (editingItem as any).period || editingItem.month)}
                  </p>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">房号:</span>
                    <span className="font-medium">{editingItem.propertyNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">租户:</span>
                    <span className="font-medium">{tenants.find(t => t.id === editingItem.tenantId)?.name || '未分配'}</span>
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
          )}
          {/* 收款凭证 */}
          {modalType === 'receipt-voucher' && editingItem && (
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
              {/* 水印 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                <div className="text-6xl font-bold text-red-700 transform -rotate-45">
                  已收款
                </div>
              </div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">收款凭证</h3>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                  ×
                </button>
              </div>
              <div className="border-2 border-gray-200 rounded-lg p-6 relative z-10">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-red-700">房租收款凭证</h2>
                  <p className="text-gray-600 mt-2">
                    编号：
                    {(() => {
                      const paymentDate = editingItem.paymentDate || new Date().toISOString().split('T')[0];
                      const dateStr = paymentDate.replace(/-/g, '');
                      // 计算当天该房号的收款笔数作为序号
                      const sameDayReceipts = rentReceipts.filter(
                        r => r.propertyNumber === editingItem.propertyNumber && 
                             r.paymentDate === paymentDate && 
                             r.status === '已支付'
                      );
                      const serialNumber = sameDayReceipts.length.toString().padStart(3, '0');
                      return `${editingItem.propertyNumber}-${dateStr}-${serialNumber}`;
                    })()}
                  </p>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">房号:</span>
                    <span className="font-medium">{editingItem.propertyNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">租户:</span>
                    <span className="font-medium">{tenants.find(t => t.id === editingItem.tenantId)?.name || '未分配'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">费用期间:</span>
                    <span>
                      {formatPeriodToChinese((editingItem as any).periodType || 'monthly', (editingItem as any).period || editingItem.month)}
                    </span>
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
          )}
          
          {/* 水电账单详情 */}
          {modalType === 'utility-detail' && editingItem && (
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">水电费账单</h3>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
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
                    <span className="text-gray-600">房号:</span>
                    <span className="font-medium">{properties.find(p => p.id === editingItem.propertyId)?.name || '未分配'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">租户:</span>
                    <span className="font-medium">{tenants.find(t => t.id === editingItem.tenantId)?.name || '未分配'}</span>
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
          )}
          
          {/* 水电账单支付凭证 */}
          {modalType === 'utility-voucher' && editingItem && (
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
              {/* 水印 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                <div className="text-6xl font-bold text-red-700 transform -rotate-45">
                  已收款
                </div>
              </div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">支付凭证</h3>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                  ×
                </button>
              </div>
              <div className="border-2 border-gray-200 rounded-lg p-6 relative z-10">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-red-700">水电费支付凭证</h2>
                  <p className="text-gray-600 mt-2">
                    编号：
                    {(() => {
                      const paymentDate = editingItem.paymentDate || new Date().toISOString().split('T')[0];
                      const dateStr = paymentDate.replace(/-/g, '');
                      const property = properties.find(p => p.id === editingItem.propertyId);
                      const propertyNumber = property?.name.split(' ')[1] || '';
                      const sameDayBills = utilityBills.filter(
                        b => b.propertyId === editingItem.propertyId && 
                             b.paymentDate === paymentDate && 
                             b.status === '已支付'
                      );
                      const serialNumber = sameDayBills.length.toString().padStart(3, '0');
                      return `${propertyNumber}-${dateStr}-${serialNumber}`;
                    })()}
                  </p>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">房号:</span>
                    <span className="font-medium">{properties.find(p => p.id === editingItem.propertyId)?.name || '未分配'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">租户:</span>
                    <span className="font-medium">{tenants.find(t => t.id === editingItem.tenantId)?.name || '未分配'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">计费周期:</span>
                    <span>{editingItem.startDate} 至 {editingItem.endDate}</span>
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
          )}


          {/* 其他表单 */}
          {(modalType === 'rent' || modalType === 'utility' || modalType === 'receipt') && (
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  {editingItem ? '编辑' : '添加'}
                  {modalType === 'rent' ? '租金记录' : modalType === 'utility' ? '水电费账单' : '房租收款通知单'}
                </h3>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* 租金记录表单 */}
                {modalType === 'rent' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700 mb-1">
                          租户
                        </label>
                        <select
                          id="tenantId"
                          name="tenantId"
                          value={formData.rent.tenantId}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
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
                        <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                          房号
                        </label>
                        <select
                          id="propertyId"
                          name="propertyId"
                          value={formData.rent.propertyId}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    </div>
                    <div>
                      <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                        金额 (¥)
                      </label>
                      <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.rent.amount}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="month" className="block text-sm font-medium text-gray-700 mb-1">
                          费用期间
                        </label>
                        <input
                          type="text"
                          id="month"
                          name="month"
                          value={formData.rent.month}
                          onChange={handleChange}
                          placeholder="例如：2024-01"
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
                          到期日期
                        </label>
                        <input
                          type="date"
                          id="dueDate"
                          name="dueDate"
                          value={formData.rent.dueDate}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700 mb-1">
                          支付日期
                        </label>
                        <input
                          type="date"
                          id="paymentDate"
                          name="paymentDate"
                          value={formData.rent.paymentDate}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                        状态
                      </label>
                      <select
                        id="status"
                        name="status"
                        value={formData.rent.status}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="未支付">未支付</option>
                        <option value="已支付">已支付</option>
                        <option value="逾期">逾期</option>
                      </select>
                    </div>
                  </>
                )}

                {/* 水电费账单表单 */}
                {modalType === 'utility' && (
                  <div className="max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="propertyId" className="block text-xs font-medium text-gray-700 mb-1">
                          房号
                        </label>
                        <select
                          id="propertyId"
                          name="propertyId"
                          value={formData.utility.propertyId}
                          onChange={handleChange}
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
                          value={formData.utility.tenantId}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="">请选择</option>
                          {tenants.map((tenant) => (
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
                        value={formData.utility.contractId}
                        onChange={handleChange}
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">请选择</option>
                        {contracts.map((contract) => (
                          <option key={contract.id} value={contract.id}>
                            {contract.contractNumber}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                      <div>
                        <label htmlFor="startDate" className="block text-xs font-medium text-gray-700 mb-1">
                          计费开始日期
                        </label>
                        <input
                          type="date"
                          id="startDate"
                          name="startDate"
                          value={formData.utility.startDate}
                          onChange={handleChange}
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
                          value={formData.utility.endDate}
                          onChange={handleChange}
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
                          value={formData.utility.previousWaterMeter}
                          onChange={handleChange}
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
                          value={formData.utility.currentWaterMeter}
                          onChange={handleChange}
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
                          value={formData.utility.waterUsage}
                          onChange={handleChange}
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
                          value={formData.utility.waterRate}
                          onChange={handleChange}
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
                          value={formData.utility.waterAmount}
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
                          value={formData.utility.previousElectricityMeter}
                          onChange={handleChange}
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
                          value={formData.utility.currentElectricityMeter}
                          onChange={handleChange}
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
                          value={formData.utility.electricityUsage}
                          onChange={handleChange}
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
                          value={formData.utility.electricityRate}
                          onChange={handleChange}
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
                          value={formData.utility.electricityAmount}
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
                          value={formData.utility.totalAmount}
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
                          value={formData.utility.paymentDate}
                          onChange={handleChange}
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
                          value={formData.utility.status}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="未支付">未支付</option>
                          <option value="已支付">已支付</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* 房租收款通知单表单 */}
                {modalType === 'receipt' && (
                  <div className="max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="propertyId" className="block text-xs font-medium text-gray-700 mb-1">
                          房源
                        </label>
                        <select
                          id="propertyId"
                          name="propertyId"
                          value={formData.receipt.propertyId}
                          onChange={handleChange}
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
                          value={formData.receipt.tenantId}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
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
                        <label htmlFor="contractId" className="block text-xs font-medium text-gray-700 mb-1">
                          合同
                        </label>
                        <select
                          id="contractId"
                          name="contractId"
                          value={formData.receipt.contractId}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="">请选择</option>
                          {contracts.map((contract) => (
                            <option key={contract.id} value={contract.id}>
                              {contract.contractNumber}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                      <div>
                        <label htmlFor="periodType" className="block text-xs font-medium text-gray-700 mb-1">
                          支付周期
                        </label>
                        <select
                          id="periodType"
                          name="periodType"
                          value={formData.receipt.periodType}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="monthly">月付</option>
                          <option value="quarterly">季度付</option>
                          <option value="halfYearly">半年付</option>
                          <option value="yearly">年付</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="period" className="block text-xs font-medium text-gray-700 mb-1">
                          费用期间
                        </label>
                        <input
                          type="text"
                          id="period"
                          name="period"
                          value={formData.receipt.period}
                          onChange={handleChange}
                          placeholder={formData.receipt.periodType === 'monthly' ? '例如：2024-01' : formData.receipt.periodType === 'quarterly' ? '例如：2024-Q1' : formData.receipt.periodType === 'halfYearly' ? '例如：2024-H1' : '例如：2024'}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="propertyNumber" className="block text-xs font-medium text-gray-700 mb-1">
                          房号
                        </label>
                        <input
                          type="text"
                          id="propertyNumber"
                          name="propertyNumber"
                          value={formData.receipt.propertyNumber}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="rentAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          租金 (¥)
                        </label>
                        <input
                          type="number"
                          id="rentAmount"
                          name="rentAmount"
                          value={formData.receipt.rentAmount}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mt-3">
                      <div>
                        <label htmlFor="waterUsage" className="block text-xs font-medium text-gray-700 mb-1">
                          用水量 (吨)
                        </label>
                        <input
                          type="number"
                          id="waterUsage"
                          name="waterUsage"
                          value={formData.receipt.waterUsage}
                          onChange={handleChange}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="waterRate" className="block text-xs font-medium text-gray-700 mb-1">
                          水费单价 (元/吨)
                        </label>
                        <input
                          type="number"
                          id="waterRate"
                          name="waterRate"
                          value={formData.receipt.waterRate}
                          onChange={handleChange}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="waterAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          水费 (¥)
                        </label>
                        <input
                          type="number"
                          id="waterAmount"
                          name="waterAmount"
                          value={formData.receipt.waterAmount}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50"
                          readOnly
                          required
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
                          value={formData.receipt.electricityUsage}
                          onChange={handleChange}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="electricityRate" className="block text-xs font-medium text-gray-700 mb-1">
                          电费单价 (元/度)
                        </label>
                        <input
                          type="number"
                          id="electricityRate"
                          name="electricityRate"
                          value={formData.receipt.electricityRate}
                          onChange={handleChange}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="electricityAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          电费 (¥)
                        </label>
                        <input
                          type="number"
                          id="electricityAmount"
                          name="electricityAmount"
                          value={formData.receipt.electricityAmount}
                          step="0.01"
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50"
                          readOnly
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                      <div>
                        <label htmlFor="internetAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          上网费 (¥)
                        </label>
                        <input
                          type="number"
                          id="internetAmount"
                          name="internetAmount"
                          value={formData.receipt.internetAmount}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="sanitationAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          卫生费 (¥)
                        </label>
                        <input
                          type="number"
                          id="sanitationAmount"
                          name="sanitationAmount"
                          value={formData.receipt.sanitationAmount}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="propertyFeeAmount" className="block text-xs font-medium text-gray-700 mb-1">
                          物业费 (¥)
                        </label>
                        <input
                          type="number"
                          id="propertyFeeAmount"
                          name="propertyFeeAmount"
                          value={formData.receipt.propertyFeeAmount}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-end items-center">
                        <label htmlFor="totalAmount" className="block text-lg font-bold text-blue-900 mr-4">
                          总金额 (¥)
                        </label>
                        <input
                          type="number"
                          id="totalAmount"
                          name="totalAmount"
                          value={formData.receipt.totalAmount}
                          step="0.01"
                          className="w-48 px-4 py-2 text-lg font-bold text-blue-900 border-2 border-blue-300 rounded-md bg-gray-50 text-right"
                          readOnly
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                      <div>
                        <label htmlFor="status" className="block text-xs font-medium text-gray-700 mb-1">
                          付款状态
                        </label>
                        <select
                          id="status"
                          name="status"
                          value={formData.receipt.status}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          <option value="未支付">未支付</option>
                          <option value="已支付">已支付</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="paymentDate" className="block text-xs font-medium text-gray-700 mb-1">
                          支付日期
                        </label>
                        <input
                          type="date"
                          id="paymentDate"
                          name="paymentDate"
                          value={formData.receipt.paymentDate}
                          onChange={handleChange}
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors"
                  >
                    {editingItem ? '保存修改' : '添加'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Rent;
