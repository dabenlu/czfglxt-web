import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Edit, Trash2, Search, Play, Pause } from 'lucide-react';

const BillGenerationRules: React.FC = () => {
  const { billGenerationRules, addBillGenerationRule, updateBillGenerationRule, deleteBillGenerationRule, generateRentReceipts } = useAppStore();
  const { isAdmin } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    cycle: 'monthly' as 'monthly' | 'quarterly' | 'halfYearly' | 'yearly',
    generationDay: 1,
    isEnabled: true,
  });

  const handleOpenModal = (rule: any | null = null) => {
    if (rule) {
      setEditingRule(rule);
      setFormData({
        name: rule.name,
        cycle: rule.cycle,
        generationDay: rule.generationDay,
        isEnabled: rule.isEnabled,
      });
    } else {
      setEditingRule(null);
      setFormData({
        name: '',
        cycle: 'monthly',
        generationDay: 1,
        isEnabled: true,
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
      [name]: name === 'generationDay' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRule) {
      updateBillGenerationRule(editingRule.id, formData);
    } else {
      addBillGenerationRule(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个自动生成规则吗？')) {
      deleteBillGenerationRule(id);
    }
  };

  const handleToggleRule = (id: string, currentStatus: boolean) => {
    updateBillGenerationRule(id, { isEnabled: !currentStatus });
  };

  const handleGenerateNow = () => {
    if (window.confirm('确定要立即生成所有符合条件的账单吗？')) {
      generateRentReceipts();
      alert('账单生成完成，请查看房租账单页面');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">账单自动生成规则</h1>
          <p className="text-gray-600">管理房租账单的自动生成规则</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleGenerateNow}
            className="bg-green-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-green-700 transition-colors"
          >
            <Play size={18} className="mr-2" />
            立即生成
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-900 text-white px-4 py-2 rounded-md flex items-center hover:bg-blue-800 transition-colors"
          >
            <Plus size={18} className="mr-2" />
            添加规则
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
              placeholder="搜索规则"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select className="ml-4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">全部状态</option>
            <option value="enabled">已启用</option>
            <option value="disabled">已禁用</option>
          </select>
        </div>
      </div>

      {/* 规则列表 */}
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
                    规则名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    生成周期
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    生成日期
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
                {billGenerationRules.map((rule, index) => (
                  <tr key={rule.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {rule.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {rule.cycle === 'monthly' ? '每月' : rule.cycle === 'quarterly' ? '每季度' : rule.cycle === 'halfYearly' ? '每半年' : '每年'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      每月{rule.generationDay}日
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleRule(rule.id, rule.isEnabled)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${rule.isEnabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'} flex items-center`}
                      >
                        {rule.isEnabled ? (
                          <>
                            <Play size={14} className="mr-1" />
                            已启用
                          </>
                        ) : (
                          <>
                            <Pause size={14} className="mr-1" />
                            已禁用
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleOpenModal(rule)}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        <Edit size={18} />
                      </button>
                      {isAdmin() && (
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 添加/编辑规则模态框 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingRule ? '编辑生成规则' : '添加生成规则'}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  规则名称
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="cycle" className="block text-sm font-medium text-gray-700 mb-1">
                  生成周期
                </label>
                <select
                  id="cycle"
                  name="cycle"
                  value={formData.cycle}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="monthly">每月</option>
                  <option value="quarterly">每季度</option>
                  <option value="halfYearly">每半年</option>
                  <option value="yearly">每年</option>
                </select>
              </div>
              <div>
                <label htmlFor="generationDay" className="block text-sm font-medium text-gray-700 mb-1">
                  生成日期
                </label>
                <input
                  type="number"
                  id="generationDay"
                  name="generationDay"
                  value={formData.generationDay}
                  onChange={handleChange}
                  min="1"
                  max="31"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">每月的第几天生成账单</p>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isEnabled"
                  name="isEnabled"
                  checked={formData.isEnabled}
                  onChange={(e) => setFormData(prev => ({ ...prev, isEnabled: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isEnabled" className="ml-2 block text-sm text-gray-700">
                  启用规则
                </label>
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
                  {editingRule ? '保存修改' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillGenerationRules;