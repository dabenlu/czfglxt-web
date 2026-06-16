import React from 'react';
import { getDisplayPeriod } from '@/pages/Rent/utils/formatters';

interface RentReceiptsProps {
  rentReceipts: any[];
  tenants: any[];
  properties: any[];
  formData: any;
  filteredReceipts: any[];
  setFilteredReceipts: React.Dispatch<React.SetStateAction<any[]>>;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  handleOpenModal: (type: string, item: any) => void;
}

const RentReceipts: React.FC<RentReceiptsProps> = ({
  rentReceipts,
  tenants,
  properties,
  formData,
  filteredReceipts,
  setFilteredReceipts,
  setFormData,
  handleOpenModal
}) => {
  return (
    <div>
      <div className="mb-4">
      </div>
      
      {/* 筛选表单 */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-property" className="block text-sm font-medium text-gray-700 mb-1">
              房源房号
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
            <label htmlFor="filter-start-date" className="block text-sm font-medium text-gray-700 mb-1">
              开始日期
            </label>
            <input
              type="date"
              id="filter-start-date"
              name="startDate"
              value={formData.filter.startDate || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  startDate: e.target.value
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-end-date" className="block text-sm font-medium text-gray-700 mb-1">
              结束日期
            </label>
            <input
              type="date"
              id="filter-end-date"
              name="endDate"
              value={formData.filter.endDate || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  endDate: e.target.value
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                // 执行查询逻辑 - 按账单日期降序排序（最新日期在前）
                const getBillDate = (receipt: any) => receipt.billDate || receipt.issueDate || '';
                const filtered = rentReceipts.filter(receipt => {
                  if (formData.filter.propertyId && receipt.propertyId !== formData.filter.propertyId) return false;
                  if (formData.filter.tenantId && receipt.tenantId !== formData.filter.tenantId) return false;
                  if (formData.filter.startDate && receipt.issueDate < formData.filter.startDate) return false;
                  if (formData.filter.endDate && receipt.issueDate > formData.filter.endDate) return false;
                  return true;
                }).sort((a, b) => {
                  const dateA = getBillDate(a);
                  const dateB = getBillDate(b);
                  return dateB.localeCompare(dateA);
                });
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
            const headers = ['序号', '费用期间', '租户', '房源房号', '租金', '水费', '电费', '上网费', '卫生费', '物业费', '合计', '账单日期', '支付日期', '状态'];
                const csvContent = [
                  headers.join(','),
                  ...filteredReceipts.map((receipt, index) => {
                    const tenant = tenants.find(t => t.id === receipt.tenantId);
                    return [
                      index + 1,
                      getDisplayPeriod((receipt as any).startDate, (receipt as any).endDate, (receipt as any).periodType || 'monthly', (receipt as any).period || receipt.month),
                      tenant?.name || '未分配',
                      receipt.propertyNumber,
                      receipt.rentAmount,
                      receipt.waterAmount,
                      receipt.electricityAmount,
                      (receipt as any).internetAmount || 0,
                      (receipt as any).sanitationAmount || 0,
                      (receipt as any).propertyFeeAmount || 0,
                      receipt.totalAmount,
                      (receipt as any).billDate || receipt.issueDate || '-',
                      receipt.paymentDate || '-',
                      receipt.status
                    ].join(',');
                  })
                ].join('\n');
                
                // 下载文件
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `房租账单-${new Date().toISOString().split('T')[0]}.csv`);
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
      
      <div className="mb-2 text-sm text-gray-500 md:hidden">
        <span className="flex items-center">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path>
          </svg>
          左右滑动查看更多
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
          </svg>
        </span>
      </div>
      <div className="overflow-x-auto rounded-lg shadow-md">
        <div className="bg-white">
          <table className="min-w-[1000px] divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  序号
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  账单日期
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  费用期间
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  房源房号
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
              支付日期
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
              {filteredReceipts.map((receipt, index) => {
                const tenant = tenants.find(t => t.id === receipt.tenantId);
                const property = properties.find(p => p.id === receipt.propertyId);
                return (
                  <tr key={receipt.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(receipt as any).billDate || receipt.issueDate || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {getDisplayPeriod((receipt as any).startDate, (receipt as any).endDate, (receipt as any).periodType || 'monthly', (receipt as any).period || receipt.month)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {property?.name || receipt.propertyNumber || '未分配'}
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
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {receipt.paymentDate || '-'}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${receipt.status === '已支付' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                {receipt.status}
              </span>
            </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal('receipt-detail', receipt)}
                        className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                      >
                        查看
                      </button>
                      {receipt.status === '已支付' && (
                        <button
                          onClick={() => handleOpenModal('receipt-voucher', receipt)}
                          className="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors mr-1"
                        >
                          凭证
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenModal('receipt', receipt)}
                        className="px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded-md hover:bg-purple-200 transition-colors"
                      >
                        编辑
                      </button>
                    </td>
                  </tr>
                );
              })}
              {/* 合计行 */}
              {filteredReceipts.length > 0 && (
                <tr className="bg-gray-50 font-semibold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan={4}>
                    合计
                  </td>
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" colSpan={4}>
                    共 {filteredReceipts.length} 条记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RentReceipts;