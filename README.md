# czfglxt

出租房管理系统 - 基于 Electron + React + SQLite 的桌面应用

## 功能特性

- 房源管理
- 租户管理
- 合同管理
- 租金记录
- 智能表具管理（支持 Modbus RTU/TCP 协议）
- 抄表记录
- 水电费账单生成
- 数据备份与恢复
- 自动备份功能

## 技术栈

- **前端**: React + TypeScript + TailwindCSS
- **桌面框架**: Electron
- **状态管理**: Zustand
- **数据库**: SQLite (better-sqlite3)
- **通信协议**: Modbus RTU/TCP

## 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# Electron 开发
npm run electron:dev

# Electron 构建
npm run electron:build
```

## 版本

当前版本: 1.2.0
