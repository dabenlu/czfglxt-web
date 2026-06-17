import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { Tenant } from '../types';

const Tenants: React.FC = () => {
  const { tenants, properties, addTenant, updateTenant, deleteTenant } = useAppStore();
  const { isAdmin } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: '',
    idCard: '',
    propertyId: '',
    status: '已入住',
    filter: {
      name: '',
      phone: '',
      status: '',
    },
  });
  const [filteredTenants, setFilteredTenants] = useState(tenants);

  // 监听租户变化，自动更新筛选后的列表
  useEffect(() => {
    const filtered = tenants.filter(tenant => {
      if (formData.filter.name && !tenant.name.toLowerCase().includes(formData.filter.name.toLowerCase())) return false;
      if (formData.filter.phone && !tenant.phone.includes(formData.filter.phone)) return false;
      if (formData.filter.status && tenant.status !== formData.filter.status) return false;
      return true;
    });
    setFilteredTenants(filtered);
  }, [tenants, formData.filter]);

  const handleOpenModal = (tenant: Tenant | null = null) => {
    if (tenant) {
      setEditingTenant(tenant);
      setFormData({
        name: tenant.name,
        phone: tenant.phone,
        gender: tenant.gender || '',
        idCard: tenant.idCard,
        propertyId: tenant.propertyId,
        status: tenant.status || '已入住',
        filter: formData.filter,
      });
    } else {
      setEditingTenant(null);
      setFormData({
        name: '',
        phone: '',
        gender: '',
        idCard: '',
        propertyId: '',
        status: '已入住',
        filter: formData.filter,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTenant) {
      updateTenant(editingTenant.id, formData);
    } else {
      addTenant(formData);
    }
    // 重置状态
    setEditingTenant(null);
    setFormData({
      name: '',
      phone: '',
      gender: '',
      idCard: '',
      propertyId: '',
      status: '已入住',
      filter: formData.filter,
    });
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个租户吗？')) {
      deleteTenant(id);
    }
  };

  return (
    <div className="p-4 md:p-6">
      {/* Header with responsive button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">租户管理</h1>
          <p className="text-gray-600">管理所有租户信息</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-900 text-white px-4 py-2.5 rounded-md flex items-center hover:bg-blue-800 transition-colors w-full sm:w-auto touch-manipulation"
        >
          <Plus size={18} className="mr-2" />
          添加租户
        </button>
      </div>

      {/* Search and filters - responsive grid */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-name" className="block text-sm font-medium text-gray-700 mb-1">
              租户姓名
            </label>
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                id="filter-name"
                name="name"
                value={formData.filter.name}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  filter: {
                    ...prev.filter,
                    name: e.target.value
                  }
                }))}
                placeholder="搜索租户姓名"
                className="w-full pl-10 pr-4 py-2.5 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
              />
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-phone" className="block text-sm font-medium text-gray-700 mb-1">
              联系电话
            </label>
            <input
              type="text"
              id="filter-phone"
              name="phone"
              value={formData.filter.phone}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  phone: e.target.value
                }
              }))}
              placeholder="搜索联系电话"
              className="w-full px-4 py-2.5 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 mb-1">
              租户状态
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
              className="w-full px-4 py-2.5 md:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
            >
              <option value="">全部状态</option>
              <option value="已入住">已入住</option>
              <option value="已退租">已退租</option>
              <option value="待入住">待入住</option>
              <option value="已逾期">已逾期</option>
              <option value="已解约">已解约</option>
            </select>
          </div>
          <div className="flex flex-row sm:flex-col gap-2 lg:flex-row">
            <button
              onClick={() => {
                // Execute filter logic
                const filtered = tenants.filter(tenant => {
                  if (formData.filter.name && !tenant.name.toLowerCase().includes(formData.filter.name.toLowerCase())) return false;
                  if (formData.filter.phone && !tenant.phone.includes(formData.filter.phone)) return false;
                  if (formData.filter.status && tenant.status !== formData.filter.status) return false;
                  return true;
                });
                setFilteredTenants(filtered);
              }}
              className="px-4 py-2.5 md:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors touch-manipulation min-h-[44px] flex-1"
            >
              查询
            </button>
            <button
              onClick={() => {
                // Export logic
                const csvContent = [
                  ['序号', '姓名', '电话', '性别', '身份证号', '房源房号', '租户状态'].join(','),
                  ...filteredTenants.map((tenant, index) => {
                    const property = properties.find(p => p.id === tenant.propertyId);
                    return [
                      index + 1,
                      tenant.name,
                      tenant.phone,
                      tenant.gender || '-',
                      tenant.idCard,
                      property?.name || '未分配',
                      tenant.status
                    ].join(',');
                  })
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `租户列表-${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
              className="px-4 py-2.5 md:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors touch-manipulation min-h-[44px] flex-1"
            >
              导出
            </button>
          </div>
        </div>
      </div>

      {/* Tenant list - mobile card view / desktop table view */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Mobile card view - hidden on desktop */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredTenants.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500">
              没有找到符合条件的租户
            </div>
          ) : (
            filteredTenants.map((tenant, index) => {
              const property = properties.find(p => p.id === tenant.propertyId);
              return (
                <div key={tenant.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-sm text-gray-500">序号: {index + 1}</span>
                      <h3 className="text-lg font-medium text-gray-900">{tenant.name}</h3>
                    </div>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${tenant.status === '已入住' ? 'bg-green-100 text-green-800' : tenant.status === '已退租' ? 'bg-gray-100 text-gray-800' : tenant.status === '待入住' ? 'bg-blue-100 text-blue-800' : tenant.status === '已逾期' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {tenant.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-500 mb-3">
                    <p><span className="font-medium">电话:</span> {tenant.phone}</p>
                    <p><span className="font-medium">性别:</span> {tenant.gender || '-'}</p>
                    <p><span className="font-medium">身份证:</span> {tenant.idCard}</p>
                    <p><span className="font-medium">房源:</span> {property?.name || '未分配'}</p>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleOpenModal(tenant)}
                      className="flex-1 px-3 py-2 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors touch-manipulation"
                    >
                      编辑
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(tenant.id)}
                        className="flex-1 px-3 py-2 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors touch-manipulation"
                      >
                        删除
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop table view - hidden on mobile */}
        <div className="hidden lg:block overflow-x-auto">
          <div className="min-w-max">
            <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                序号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                姓名
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                电话
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                性别
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                身份证号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                租户状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredTenants.map((tenant, index) => {
              const property = properties.find(p => p.id === tenant.propertyId);
              return (
                <tr key={tenant.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {tenant.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tenant.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tenant.gender || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {tenant.idCard}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {property?.name || '未分配'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${tenant.status === '已入住' ? 'bg-green-100 text-green-800' : tenant.status === '已退租' ? 'bg-gray-100 text-gray-800' : tenant.status === '待入住' ? 'bg-blue-100 text-blue-800' : tenant.status === '已逾期' ? 'bg-red-100 text-red-800' : tenant.status === '已解约' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                      {tenant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(tenant)}
                      className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                    >
                      编辑
                    </button>
                    {isAdmin() && (
                      <button
                        onClick={() => handleDelete(tenant.id)}
                        className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                      >
                        删除
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredTenants.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                  没有找到符合条件的租户
                </td>
              </tr>
            )}
          </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit tenant modal - full screen on mobile */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 sm:p-0">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            {/* Modal header with close button */}
            <div className="flex justify-between items-center mb-4 pb-3 border-b">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingTenant ? '编辑租户' : '添加租户'}
              </h3>
              <button 
                onClick={handleCloseModal} 
                className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full touch-manipulation"
                aria-label="关闭"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    姓名
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    电话
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                    性别
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  >
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="idCard" className="block text-sm font-medium text-gray-700 mb-1">
                    身份证号
                  </label>
                  <input
                    type="text"
                    id="idCard"
                    name="idCard"
                    value={formData.idCard}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                    房源房号
                  </label>
                  <select
                    id="propertyId"
                    name="propertyId"
                    value={formData.propertyId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  >
                    <option value="">请选择入住的房间</option>
                    {properties.map((property) => (
                      <option key={property.id} value={property.id}>
                        {property.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    租户状态
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 touch-manipulation min-h-[44px]"
                    required
                  >
                    <option value="已入住">已入住</option>
                    <option value="已退租">已退租</option>
                    <option value="待入住">待入住</option>
                    <option value="已逾期">已逾期</option>
                    <option value="已解约">已解约</option>
                  </select>
                </div>
              </div>
              {/* Responsive action buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-3 sm:py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors touch-manipulation min-h-[44px]"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-3 sm:py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors touch-manipulation min-h-[44px]"
                >
                  {editingTenant ? '保存修改' : '添加租户'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tenants;
