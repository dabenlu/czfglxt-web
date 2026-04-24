

// 表单数据类型定义
export interface FormData {
  filter: {
    propertyId: string;
    tenantId: string;
    startMonth: string;
    endMonth: string;
  };
  rent: {
    tenantId: string;
    propertyId: string;
    amount: number;
    dueDate: string;
    paymentDate: string;
    status: string;
    month: string;
  };
  utility: {
    propertyId: string;
    tenantId: string;
    contractId: string;
    period: string;
    startDate: string;
    endDate: string;
    previousWaterMeter: number;
    currentWaterMeter: number;
    previousElectricityMeter: number;
    currentElectricityMeter: number;
    electricityUsage: number;
    waterUsage: number;
    electricityRate: number;
    waterRate: number;
    electricityAmount: number;
    waterAmount: number;
    totalAmount: number;
    status: string;
    dueDate: string;
    billDate: string;
    paymentDate: string;
  };
  receipt: {
    propertyId: string;
    tenantId: string;
    contractId: string;
    periodType: 'monthly' | 'quarterly' | 'halfYearly' | 'yearly';
    period: string;
    startDate: string;
    endDate: string;
    propertyNumber: string;
    rentAmount: number;
    waterUsage: number;
    waterRate: number;
    waterAmount: number;
    electricityUsage: number;
    electricityRate: number;
    electricityAmount: number;
    internetAmount: number;
    sanitationAmount: number;
    propertyFeeAmount: number;
    totalAmount: number;
    status: string;
    issueDate: string;
    billDate: string;
    paymentDate: string;
  };
}

// 初始表单数据
export const initialFormData: FormData = {
  filter: {
    propertyId: '',
    tenantId: '',
    startMonth: '',
    endMonth: '',
  },
  rent: {
    tenantId: '',
    propertyId: '',
    amount: 0,
    dueDate: '',
    paymentDate: '',
    status: '未支付',
    month: '',
  },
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
    billDate: '',
    paymentDate: '',
  },
  receipt: {
    propertyId: '',
    tenantId: '',
    contractId: '',
    periodType: 'monthly',
    period: '',
    startDate: '',
    endDate: '',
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
    billDate: '',
    paymentDate: '',
  },
};

// 处理租金记录表单变更
export const handleRentChange = (formData: FormData, setFormData: React.Dispatch<React.SetStateAction<FormData>>, name: string, value: string | number) => {
  setFormData(prev => ({
    ...prev,
    rent: {
      ...prev.rent,
      [name]: name === 'amount' ? parseFloat(value as string) : value
    },
  }));
};

// 处理水电费表单变更
export const handleUtilityChange = (
  formData: FormData, 
  setFormData: React.Dispatch<React.SetStateAction<FormData>>, 
  name: string, 
  value: string | number,
  properties: any[],
  tenants: any[],
  contracts: any[],
  utilityBills: any[],
  meterReadings: any[]
) => {
  setFormData(prev => {
    const newUtility = {
      ...prev.utility,
      [name]: name === 'electricityUsage' || name === 'waterUsage' || name === 'electricityRate' || name === 'waterRate' || name === 'electricityAmount' || name === 'waterAmount' || name === 'totalAmount' || name === 'previousWaterMeter' || name === 'currentWaterMeter' || name === 'previousElectricityMeter' || name === 'currentElectricityMeter' ? parseFloat(value as string) : value
    };
    
    // 选择房号时自动填充租户和合同信息
    if (name === 'propertyId' && value) {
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
};

// 处理房租缴费单表单变更
export const handleReceiptChange = (
  formData: FormData, 
  setFormData: React.Dispatch<React.SetStateAction<FormData>>, 
  name: string, 
  value: string | number,
  properties: any[],
  tenants: any[],
  contracts: any[],
  utilityBills: any[]
) => {
  setFormData(prev => {
    const newReceipt = {
      ...prev.receipt,
      [name]: name === 'rentAmount' || name === 'waterUsage' || name === 'waterRate' || name === 'waterAmount' || name === 'electricityUsage' || name === 'electricityRate' || name === 'electricityAmount' || name === 'internetAmount' || name === 'sanitationAmount' || name === 'propertyFeeAmount' || name === 'totalAmount' ? parseFloat(value as string) : value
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
      } else if (newReceipt.periodType === 'quarterly' && typeof value === 'string') {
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
      } else if (newReceipt.periodType === 'halfYearly' && typeof value === 'string') {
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
      } else if (newReceipt.periodType === 'yearly' && typeof value === 'string') {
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
};

// 处理表单变更的主函数
export const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  formData: FormData,
  setFormData: React.Dispatch<React.SetStateAction<FormData>>,
  modalType: 'rent' | 'utility' | 'receipt',
  properties: any[],
  tenants: any[],
  contracts: any[],
  utilityBills: any[],
  meterReadings: any[]
) => {
  const { name, value } = e.target;
  
  if (modalType === 'rent') {
    handleRentChange(formData, setFormData, name, value);
  } else if (modalType === 'utility') {
    handleUtilityChange(formData, setFormData, name, value, properties, tenants, contracts, utilityBills, meterReadings);
  } else if (modalType === 'receipt') {
    handleReceiptChange(formData, setFormData, name, value, properties, tenants, contracts, utilityBills);
  }
};

// 处理打开模态框
export const handleOpenModal = (
  type: 'rent' | 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher',
  item: any,
  setModalType: React.Dispatch<React.SetStateAction<'rent' | 'utility' | 'receipt' | 'receipt-detail' | 'receipt-voucher' | 'utility-detail' | 'utility-voucher'>>,
  setEditingItem: React.Dispatch<React.SetStateAction<any>>,
  setFormData: React.Dispatch<React.SetStateAction<FormData>>
) => {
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
          billDate: (item as any).billDate || item.issueDate || '',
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
          startDate: (item as any).startDate || '',
          endDate: (item as any).endDate || '',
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
          billDate: (item as any).billDate || item.issueDate || '',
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
      const todayStr = today.toISOString().split('T')[0];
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
          previousWaterMeter: 0, currentWaterMeter: 0,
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
          billDate: todayStr,
          paymentDate: '',
        },
      }));
    } else if (type === 'receipt') {
            const today = new Date();
            const todayStr = today.toISOString().split('T')[0];
            const defaultPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
            // 设置默认的开始和结束日期为本月的第一天和最后一天
            const defaultStartDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
            const defaultEndDate = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
            
            setFormData(prev => ({
              ...prev,
              receipt: {
                propertyId: '',
                tenantId: '',
                contractId: '',
                periodType: 'monthly',
                period: defaultPeriod,
                startDate: defaultStartDate,
                endDate: defaultEndDate,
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
                issueDate: todayStr,
                billDate: todayStr,
                paymentDate: '',
              },
            }));
    }
  }
};