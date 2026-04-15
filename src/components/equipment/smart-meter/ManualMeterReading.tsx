import React from 'react';
import { Plus } from 'lucide-react';

interface ManualMeterReadingProps {
  onOpenModal: (type: 'smart-meter' | 'meter-reading' | 'meter-reading-rule', item?: unknown) => void;
}

const ManualMeterReading: React.FC<ManualMeterReadingProps> = ({ onOpenModal }) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-md font-medium text-gray-700">人工抄表</h4>
        <p className="text-sm text-gray-500">手动录入抄表数据</p>
      </div>
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="mb-6">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <Plus size={32} className="text-blue-900" />
          </div>
        </div>
        <h5 className="text-lg font-medium text-gray-800 mb-2">添加人工抄表记录</h5>
        <p className="text-gray-600 mb-6">
          点击下方按钮，手动录入电表或水表的抄表数据
        </p>
        <button
          onClick={() => onOpenModal('meter-reading')}
          className="bg-blue-900 text-white px-6 py-3 rounded-md flex items-center hover:bg-blue-800 transition-colors mx-auto"
        >
          <Plus size={20} className="mr-2" />
          录入抄表数据
        </button>
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md text-left">
          <h6 className="font-medium text-blue-800 mb-2">操作说明</h6>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• 点击"录入抄表数据"按钮打开表单</li>
            <li>• 选择要抄表的表具</li>
            <li>• 输入当前表具的读数</li>
            <li>• 确认无误后提交记录</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ManualMeterReading;