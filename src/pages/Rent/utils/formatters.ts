// 生成月份选项
export const generateMonthOptions = () => {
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
export const formatMonthToChinese = (monthStr: string) => {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-');
  return `${year}年${parseInt(month)}月份`;
};

// 转换周期格式为中文格式
export const formatPeriodToChinese = (periodType: string, period: string) => {
  if (!period) return '';
  // 检查period是否已经是中文格式
  if (period.includes('年') && (period.includes('月') || period.includes('季度') || period.includes('半年'))) {
    return period;
  }
  switch (periodType) {
    case 'monthly':
      return formatMonthToChinese(period);
    case 'quarterly': {
      const [qYear, qQuarter] = period.split('-Q');
      if (qQuarter && !isNaN(parseInt(qQuarter))) {
        return `${qYear}年第${qQuarter}季度`;
      } else {
        return period;
      }
    }
    case 'halfYearly': {
      const [hYear, hHalf] = period.split('-H');
      if (hHalf && !isNaN(parseInt(hHalf))) {
        return `${hYear}年第${hHalf}半年`;
      } else {
        return period;
      }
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

// 格式化日期范围为显示格式
export const formatDateRange = (startDate: string, endDate: string) => {
  if (!startDate && !endDate) return '';
  if (startDate && !endDate) return startDate;
  if (!startDate && endDate) return endDate;
  return `${startDate} 至 ${endDate}`;
};

// 获取显示的费用期间，优先使用日期范围，如果没有则使用传统的期间格式
export const getDisplayPeriod = (startDate: string, endDate: string, periodType: string, period: string) => {
  if (startDate || endDate) {
    return formatDateRange(startDate, endDate);
  }
  return formatPeriodToChinese(periodType, period);
};