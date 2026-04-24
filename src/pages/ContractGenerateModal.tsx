import React from 'react';
import { Contract, ContractTemplate } from '../types';

interface ContractGenerateModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPreview?: boolean;
  editingContract: Contract | null;
  selectedTemplateId: string;
  onTemplateChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onGenerate: () => void;
  onPreview: () => void;
  contractTemplates: ContractTemplate[];
  previewContent?: string;
  currentPreviewContent?: string;
  onDownloadCurrentPreview?: () => void;
}

const ContractGenerateModal: React.FC<ContractGenerateModalProps> = ({
  isOpen,
  onClose,
  isPreview = false,
  editingContract,
  selectedTemplateId,
  onTemplateChange,
  onGenerate,
  onPreview,
  contractTemplates,
  previewContent,
  currentPreviewContent,
  onDownloadCurrentPreview
}) => {
  if (!isOpen) return null;

  const content = isPreview ? currentPreviewContent || previewContent : previewContent;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {isPreview ? '预览合同' : '生成合同'}
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>
        {!content && (
          <div className="mb-4">
            <label htmlFor="templateId" className="block text-sm font-medium text-gray-700 mb-1">
              选择合同模板
            </label>
            <select
              id="templateId"
              value={selectedTemplateId}
              onChange={onTemplateChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择</option>
              {contractTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {content && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">合同预览</h4>
            <div className="border border-gray-200 rounded-md p-4 bg-white min-h-[300px]" dangerouslySetInnerHTML={{ __html: content }} />
          </div>
        )}
        <div className="flex justify-end space-x-3 pt-4">
          {!content && (
            <button
              type="button"
              onClick={isPreview ? onPreview : onGenerate}
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800"
              disabled={!selectedTemplateId}
            >
              {isPreview ? '预览' : '生成'}
            </button>
          )}
          {content && (
            <button
              type="button"
              onClick={onDownloadCurrentPreview || onGenerate}
              className="px-4 py-2 bg-green-700 text-white rounded-md hover:bg-green-600"
            >
              下载
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContractGenerateModal;