## 1. 架构设计
```mermaid
flowchart TD
    A[前端] --> B[本地存储]
    A --> C[模拟数据]
    
    subgraph 前端
        D[React组件]
        E[状态管理]
        F[路由]
        G[UI库]
    end
    
    D --> E
    D --> F
    D --> G
    E --> B
```

## 2. 技术描述
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 状态管理：Zustand (使用persist中间件实现本地存储持久化)
- 路由：React Router DOM
- UI组件：自定义组件 + Lucide React Icons
- 数据存储：Local Storage (用于持久化)
- 图表：Recharts
- 表单处理：React Hook Form
- 验证：Zod
- 桌面打包：Electron (支持Windows、macOS和Linux)

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 仪表盘 |
| /properties | 房源管理 |
| /tenants | 租户管理 |
| /contracts | 合同管理 |
| /rent | 租金管理 |
| /equipment | 设备管理 |
| /users | 用户管理 |
| /backup-restore | 备份恢复 |
| /login | 登录页面 |

## 4. API定义
- 无后端API，所有数据存储在Local Storage中

## 5. 服务器架构图
- 不适用

## 6. 数据模型
### 6.1 数据模型定义
```mermaid
erDiagram
    PROPERTY ||--o{ TENANT : 拥有
    PROPERTY ||--o{ EQUIPMENT : 包含
    PROPERTY ||--o{ RENT_RECORD : 生成
    PROPERTY ||--o{ CONTRACT : 拥有
    PROPERTY ||--o{ UTILITY_BILL : 生成
    PROPERTY ||--o{ RENT_RECEIPT : 生成
    TENANT ||--o{ RENT_RECORD : 支付
    TENANT ||--o{ CONTRACT : 签署
    TENANT ||--o{ UTILITY_BILL : 支付
    TENANT ||--o{ RENT_RECEIPT : 支付
    EQUIPMENT ||--o{ MAINTENANCE_RECORD : 拥有
    CONTRACT ||--o{ RENT_RECORD : 生成
    CONTRACT ||--o{ UTILITY_BILL : 生成
    CONTRACT ||--o{ RENT_RECEIPT : 生成
    CONTRACT_TEMPLATE ||--o{ CONTRACT : 被使用
```

### 6.2 数据定义

#### 房源 (Property)
- id: string (唯一标识)
- name: string (房源名称)
- address: string (地址)
- type: string (类型：公寓、别墅等)
- area: number (面积)
- bedrooms: number (卧室数量)
- bathrooms: number (浴室数量)
- status: string (状态：空闲、已出租、维护中)
- monthlyRent: number (月租金)
- deposit: number (押金)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 租户 (Tenant)
- id: string (唯一标识)
- name: string (姓名)
- phone: string (电话)
- email: string (邮箱)
- idCard: string (身份证号)
- propertyId: string (关联房源ID)
- leaseStartDate: string (租赁开始日期)
- leaseEndDate: string (租赁结束日期)
- status: string (状态：活跃、已退租)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 设备 (Equipment)
- id: string (唯一标识)
- name: string (设备名称)
- type: string (设备类型：电器、家具等)
- propertyId: string (关联房源ID)
- status: string (状态：正常、需要维修、已损坏)
- purchaseDate: string (购买日期)
- warrantyEndDate: string (保修期结束日期)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 租金记录 (RentRecord)
- id: string (唯一标识)
- tenantId: string (关联租户ID)
- propertyId: string (关联房源ID)
- amount: number (金额)
- dueDate: string (到期日期)
- paymentDate: string (支付日期)
- status: string (状态：未支付、已支付、逾期)
- month: string (缴费月份)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 维护记录 (MaintenanceRecord)
- id: string (唯一标识)
- equipmentId: string (关联设备ID)
- propertyId: string (关联房源ID)
- description: string (描述)
- date: string (日期)
- cost: number (费用)
- status: string (状态：待处理、处理中、已完成)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 合同 (Contract)
- id: string (唯一标识)
- propertyId: string (关联房源ID)
- tenantId: string (关联租户ID)
- contractNumber: string (合同编号)
- startDate: string (开始日期)
- endDate: string (结束日期)
- monthlyRent: number (月租金)
- deposit: number (押金)
- paymentCycle: string (支付周期：月付、季付、年付)
- status: string (状态：有效、已过期、已终止)
- terms: string (合同条款)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 水电费账单 (UtilityBill)
- id: string (唯一标识)
- propertyId: string (关联房源ID)
- tenantId: string (关联租户ID)
- contractId: string (关联合同ID)
- period: string (计费周期)
- electricityUsage: number (电量使用量)
- waterUsage: number (水量使用量)
- electricityRate: number (电价，默认1元/度)
- waterRate: number (水价，默认5元/吨)
- electricityAmount: number (电费金额)
- waterAmount: number (水费金额)
- totalAmount: number (总金额)
- status: string (状态：未支付、已支付)
- dueDate: string (到期日期)
- paymentDate: string (支付日期)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 房租缴费单 (RentReceipt)
- id: string (唯一标识)
- propertyId: string (关联房源ID)
- tenantId: string (关联租户ID)
- contractId: string (关联合同ID)
- month: string (月份)
- propertyNumber: string (房号)
- rentAmount: number (租金金额)
- waterAmount: number (水费金额)
- electricityAmount: number (电费金额)
- internetAmount: number (上网费金额)
- sanitationAmount: number (卫生费金额)
- propertyFeeAmount: number (物业费金额)
- totalAmount: number (合计金额)
- status: string (状态：未支付、已支付)
- issueDate: string (开票日期)
- paymentDate: string (支付日期)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 用户 (User)
- id: string (唯一标识)
- username: string (用户名)
- password: string (密码，加密存储)
- name: string (姓名)
- phone: string (电话)
- email: string (邮箱)
- createdAt: string (创建时间)
- updatedAt: string (更新时间)

#### 合同模板 (ContractTemplate)
- id: string (唯一标识)
- name: string (模板名称)
- content: string (模板内容，包含占位符)

## 7. 关键功能实现

### 7.1 合同模板功能
- 实现了两个默认合同模板：标准房屋租赁合同和简易房屋租赁合同
- 支持添加、编辑、删除合同模板
- 模板内容支持使用占位符，如{tenantName}、{propertyAddress}等
- 选择模板后，系统自动将合同信息填充到模板中生成最终合同

### 7.2 合同生成与下载
- 支持选择合同模板生成WORD格式的合同
- 自动填充合同信息到模板中的占位符
- 生成的合同文件可直接下载

### 7.3 租金管理功能
- 租金记录添加了缴费月份字段
- 水电费计算默认电价为1元/度，水价为5元/吨
- 房租缴费单包含自来水费、电费、上网费、卫生费、物业费等项目

### 7.4 用户管理功能
- 支持添加、编辑、删除用户
- 用户信息存储在本地存储中

### 7.5 备份恢复功能
- 支持导出系统数据为JSON格式
- 支持导入JSON格式的系统数据

### 7.6 桌面应用打包
- 使用Electron打包为Windows、macOS和Linux桌面应用
- 提供了详细的打包说明文档

## 8. 项目结构

```
src/
├── components/         # 组件
│   ├── Sidebar.tsx     # 侧边栏
│   └── Empty.tsx       # 空状态组件
├── pages/              # 页面
│   ├── Login.tsx       # 登录页面
│   ├── Dashboard.tsx   # 仪表盘
│   ├── Properties.tsx  # 房源管理
│   ├── Tenants.tsx     # 租户管理
│   ├── Contracts.tsx   # 合同管理
│   ├── Rent.tsx        # 租金管理
│   ├── Equipment.tsx   # 设备管理
│   ├── Users.tsx       # 用户管理
│   └── BackupRestore.tsx # 备份恢复
├── store/              # 状态管理
│   ├── authStore.ts    # 认证状态
│   └── appStore.ts     # 应用状态
├── types.ts            # 类型定义
├── App.tsx             # 应用主组件
└── main.tsx            # 入口文件
```