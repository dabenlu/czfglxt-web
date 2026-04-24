import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { Property } from '../types';

const Properties: React.FC = () => {
  const { properties, addProperty, updateProperty, deleteProperty } = useAppStore();
  const { isAdmin } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    type: '',
    area: 0,
    layout: '',
    status: '空闲',
    facilities: [] as string[],
    filter: {
      name: '',
      type: '',
      status: '',
    },
  });
  const [filteredProperties, setFilteredProperties] = useState(properties);

  // 监听房源变化，自动更新筛选后的列表
  useEffect(() => {
    const filtered = properties.filter(property => {
      if (formData.filter.name && !property.name.toLowerCase().includes(formData.filter.name.toLowerCase())) return false;
      if (formData.filter.type && property.type !== formData.filter.type) return false;
      if (formData.filter.status && property.status !== formData.filter.status) return false;
      return true;
    });
    setFilteredProperties(filtered);
  }, [properties, formData.filter]);

  const handleOpenModal = (property: Property | null = null) => {
    if (property) {
      setEditingProperty(property);
      setFormData({
        name: property.name,
        address: property.address,
        type: property.type,
        area: property.area,
        layout: property.layout || '',
        status: property.status,
        facilities: property.facilities || [],
        filter: formData.filter,
      });
    } else {
      setEditingProperty(null);
      setFormData({
        name: '',
        address: '',
        type: '',
        area: 0,
        layout: '',
        status: '空闲',
        facilities: [],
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
      [name]: name === 'area' ? parseFloat(value) : value
    }));
  };

  const handleFacilityChange = (facility: string) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProperty) {
      updateProperty(editingProperty.id, formData);
    } else {
      addProperty(formData);
    }
    // 重置状态
    setEditingProperty(null);
    setFormData({
      name: '',
      address: '',
      type: '',
      area: 0,
      layout: '',
      status: '空闲',
      facilities: [],
      filter: formData.filter,
    });
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个房源吗？')) {
      deleteProperty(id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">房源管理</h1>
          <p className="text-gray-600">管理所有出租房源</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
        >
          <Plus size={18} className="mr-2" />
          添加房源
        </button>
      </div>

      {/* 搜索和筛选 */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-name" className="block text-sm font-medium text-gray-700 mb-1">
              房源房号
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
                placeholder="搜索房源房号"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-type" className="block text-sm font-medium text-gray-700 mb-1">
              房源类型
            </label>
            <select
              id="filter-type"
              name="type"
              value={formData.filter.type}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                filter: {
                  ...prev.filter,
                  type: e.target.value
                }
              }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">全部类型</option>
              <option value="公寓">公寓</option>
              <option value="别墅">别墅</option>
              <option value="写字楼">写字楼</option>
              <option value="商铺">商铺</option>
              <option value="自建房">自建房</option>
              <option value="小区住宅">小区住宅</option>
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 mb-1">
              房源状态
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
              <option value="空闲">空闲</option>
              <option value="已出租">已出租</option>
              <option value="维护中">维护中</option>
            </select>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                // 执行查询逻辑
                const filtered = properties.filter(property => {
                  if (formData.filter.name && !property.name.toLowerCase().includes(formData.filter.name.toLowerCase())) return false;
                  if (formData.filter.type && property.type !== formData.filter.type) return false;
                  if (formData.filter.status && property.status !== formData.filter.status) return false;
                  return true;
                });
                setFilteredProperties(filtered);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              查询
            </button>
            <button
              onClick={() => {
                // 导出逻辑
                const csvContent = [
                  ['序号', '房源房号', '地址', '房源类型', '面积', '户型', '设施设备', '房源状态'].join(','),
                  ...filteredProperties.map((property, index) => [
                    index + 1,
                    property.name,
                    property.address,
                    property.type,
                    property.area + '㎡',
                    property.layout || '-',
                    property.facilities?.join('、') || '-',
                    property.status
                  ].join(','))
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', `房源列表-${new Date().toISOString().split('T')[0]}.csv`);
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

      {/* 房源列表 */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                序号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源房号
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                地址
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源类型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                面积
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                户型
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                设施设备
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                房源状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredProperties.map((property, index) => (
              <tr key={property.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {property.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {property.address}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {property.type}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {property.area}㎡
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {property.layout || '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {property.facilities && property.facilities.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {property.facilities.map((facility) => (
                        <span key={facility} className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                          {facility}
                        </span>
                      ))}
                    </div>
                  ) : (
                    '-' 
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${property.status === '空闲' ? 'bg-yellow-100 text-yellow-800' : property.status === '已出租' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {property.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleOpenModal(property)}
                    className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors mr-1"
                  >
                    编辑
                  </button>
                  {isAdmin() && (
                    <button
                      onClick={() => handleDelete(property.id)}
                      className="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                    >
                      删除
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filteredProperties.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                  没有找到符合条件的房源
                </td>
              </tr>
            )}
          </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 添加/编辑房源模态框 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingProperty ? '编辑房源' : '添加房源'}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    房源房号
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                    房源类型
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">请选择</option>
                    <option value="公寓">公寓</option>
                    <option value="别墅">别墅</option>
                    <option value="写字楼">写字楼</option>
                    <option value="商铺">商铺</option>
                    <option value="自建房">自建房</option>
                    <option value="小区住宅">小区住宅</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-1">
                    面积 (㎡)
                  </label>
                  <input
                    type="number"
                    id="area"
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  地址
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="layout" className="block text-sm font-medium text-gray-700 mb-1">
                    户型
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <select
                        value={formData.layout}
                        onChange={(e) => setFormData(prev => ({ ...prev, layout: e.target.value }))}
                        className="w-full h-10 px-4 pr-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                      >
                        <option value="">请选择户型</option>
                        <option value="一室户">一室户</option>
                        <option value="单身公寓">单身公寓</option>
                        <option value="单间">单间</option>
                        <option value="一室一厅一卫">一室一厅一卫</option>
                        <option value="两室一厅一卫">两室一厅一卫</option>
                        <option value="两室一厅两卫">两室一厅两卫</option>
                        <option value="三室一厅一卫">三室一厅一卫</option>
                        <option value="三室一厅两卫">三室一厅两卫</option>
                        <option value="三室两厅两卫">三室两厅两卫</option>
                        <option value="四室一厅一卫">四室一厅一卫</option>
                        <option value="四室一厅两卫">四室一厅两卫</option>
                        <option value="四室两厅两卫">四室两厅两卫</option>
                        <option value="五室及以上">五室及以上</option>
                        <option value="复式">复式</option>
                        <option value="跃层">跃层</option>
                        <option value="阁楼">阁楼</option>
                        <option value="其他">其他</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        id="layout"
                        name="layout"
                        value={formData.layout}
                        onChange={handleChange}
                        className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="或自定义户型"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    房源状态
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full h-10 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="空闲">空闲</option>
                    <option value="已出租">已出租</option>
                    <option value="维护中">维护中</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  设施设备
                </label>
                <div className="flex flex-wrap gap-4">
                  {['热水器', '空调', '冰箱', '洗衣机', '电视机', '宽带', '家具'].map((facility) => (
                    <div key={facility} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`facility-${facility}`}
                        checked={formData.facilities.includes(facility)}
                        onChange={() => handleFacilityChange(facility)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`facility-${facility}`} className="ml-2 text-sm text-gray-700">
                        {facility}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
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
                  {editingProperty ? '保存修改' : '添加房源'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Properties;
