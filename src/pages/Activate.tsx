import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

const Activate: React.FC = () => {
  const [registrationCode, setRegistrationCode] = useState('');
  const [error, setError] = useState('');
  const { activate, isActivated } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!registrationCode) {
      setError('请输入注册码');
      return;
    }

    const success = await activate(registrationCode);
    if (success) {
      navigate('/login');
    } else {
      setError('注册码错误');
    }
  };

  if (isActivated) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* 背景层 */}
      <div className="absolute inset-0 bg-cover bg-center opacity-50" style={{ backgroundImage: "url('./LOGO.svg')" }} />
      {/* 激活框 */}
      <div className="relative z-10 bg-white p-8 rounded-lg shadow-lg w-96">
        <div className="flex items-center justify-center mb-6">
          <img src="./LOGO.svg" alt="Logo" className="w-12 h-12 mr-3" />
          <h2 className="text-2xl font-bold text-center text-blue-900">DBL出租房管理系统</h2>
        </div>
        <h3 className="text-xl font-semibold text-center mb-6">软件激活</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="registrationCode" className="block text-sm font-medium text-gray-700 mb-1">注册码</label>
            <input
              type="text"
              id="registrationCode"
              value={registrationCode}
              onChange={(e) => setRegistrationCode(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入注册码"
              required
            />
          </div>
          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}
          <button
            type="submit"
            className="w-full bg-blue-900 text-white py-2 px-4 rounded-md hover:bg-blue-800 transition-colors"
          >
            激活
          </button>
        </form>
        
        {/* 版权信息 */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center text-gray-500 text-sm">
          Copyright © 2026 DABENLU. All rights reserved.
        </div>

      </div>
    </div>
  );
};

export default Activate;
