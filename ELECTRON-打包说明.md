# 出租房管理系统 - 桌面应用打包说明

## 概述
本系统可以使用 Electron 打包成桌面应用程序，支持 Windows、Mac 和 Linux。

## 前置要求
1. 已安装 Node.js（建议 16.x 或更高版本）
2. 已下载本项目到本地

## 安装依赖

在项目根目录下执行以下命令：

```bash
npm install
```

这将安装所有必要的依赖，包括 Electron 和 electron-builder。

## 开发模式运行

### 方式一：浏览器开发（推荐用于开发）
```bash
npm run dev
```
访问 http://localhost:5173

### 方式二：Electron 开发模式
```bash
npm run electron:dev
```
这会在 Electron 窗口中打开应用，并自动打开开发者工具。

## 打包成桌面应用

### 打包当前平台的应用
```bash
npm run electron:build
```

### 分别打包不同平台

#### Windows
```bash
npm run electron:build:win
```
会生成 `.exe` 安装文件，放在 `release` 目录中。

#### Mac
```bash
npm run electron:build:mac
```
会生成 `.dmg` 安装文件，放在 `release` 目录中。

#### Linux
```bash
npm run electron:build:linux
```
会生成 `.AppImage` 文件，放在 `release` 目录中。

## 注意事项

1. **跨平台打包**：建议在对应平台上打包该平台的安装包，以获得最佳兼容性。

2. **数据存储**：
   - 桌面版本的数据仍然存储在本地存储中
   - 建议定期使用系统内的备份功能导出数据
   - 重新安装应用会清除本地数据

3. **应用图标**：
   - 当前使用的是项目中的 favicon.svg
   - 如需自定义图标，请替换 `public/favicon.svg`，或在 package.json 的 build 配置中指定新图标路径

4. **应用名称**：
   - 应用名称可以在 package.json 的 `build.productName` 中修改
   - 应用 ID 在 `build.appId` 中修改

## 常见问题

### 1. 打包失败
- 确保已安装所有依赖：`npm install`
- 确保项目已构建：`npm run build`
- 检查网络连接（首次打包需要下载 Electron）

### 2. 应用打开后空白
- 确保先运行 `npm run build` 构建前端资源
- 检查 `dist/index.html` 文件是否存在

### 3. Windows 杀毒软件警告
- 这是正常现象，因为应用没有数字签名
- 可以在杀毒软件中添加信任

## 其他打包方式

### PWA（渐进式 Web 应用）
如果不想使用 Electron，也可以将应用打包成 PWA，用户可以直接在浏览器中安装使用。

### 直接使用 dist 文件夹
- 将 `dist` 文件夹复制到任何电脑
- 使用 Python 或其他简易服务器运行
- 或者使用静态网站托管服务（如 GitHub Pages、Netlify、Vercel）

## 技术支持
如有问题，请检查：
1. Node.js 版本是否符合要求
2. 依赖是否完整安装
3. 构建是否成功完成

## 快速开始

### 最简单的方式（推荐给普通用户）
1. 使用 `npm run build` 构建项目
2. 将 `dist` 文件夹复制到需要使用的电脑
3. 使用 Python 简易服务器运行：
   ```bash
   cd dist
   python3 -m http.server 8000
   ```
4. 访问 http://localhost:8000

### 专业方式（打包成桌面应用）
1. 安装依赖：`npm install`
2. 打包应用：`npm run electron:build`
3. 在 `release` 文件夹中找到安装包
4. 安装并使用
