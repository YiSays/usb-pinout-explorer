# USB 引脚交互工具

当前版本：`0.1.1`

面向电子维修、硬件开发和学习者的 USB 引脚交互式查询工具。它把连接器引脚图、功能说明和基础诊断提示放在同一个界面中，支持两个方向的查询：

- **引脚 → 功能**：点击一个引脚，查看名称、类别、电气说明和相关功能。
- **功能 → 引脚**：选择供电、USB 2.0、SuperSpeed、USB PD 或 Alt Mode 等功能，反向高亮所需引脚。

## 当前状态

阶段一 MVP 已完成并可以本地运行。当前版本包含 USB-A 2.0、USB-A 3.x 和 USB Type-C 的数据、双向查询、交互式 SVG 引脚图、无障碍键盘操作、中英文界面、浅色 / 深色 / 跟随系统主题和核心交互测试。

## 快速开始

环境要求：Node.js 18 或更高版本，以及 npm。

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:5173`。常用检查命令：

```bash
npm run test            # 单次运行测试
npm run test:watch      # watch 模式
npm run test:coverage   # 生成覆盖率报告
npm run typecheck       # TypeScript 项目引用检查
npm run lint            # ESLint 检查
npm run format:check    # Prettier 格式检查
npm run build           # 类型检查并构建 dist/
npm run preview         # 预览生产构建
```

## 免费发布到 GitHub Pages

可以。本项目是纯静态 Vite + React 应用，公开 GitHub 仓库可以免费使用 GitHub Pages。仓库已包含 GitHub Actions 发布工作流：推送到 `main` 分支后会自动构建并发布。

首次启用时：

1. 将仓库推送到 GitHub；
2. 打开仓库的 **Settings → Pages**；
3. 在 **Build and deployment** 中选择 **GitHub Actions**；
4. 等待工作流完成，访问 `https://<用户名>.github.io/<仓库名>/`。

工作流会自动为 Vite 设置项目路径，因此不需要手动修改 `base`。GitHub Pages 适合这个项目的前端展示，但仓库和构建产物会公开；不要提交密钥、私有数据或服务端代码。

## 已实现功能

### 连接器与引脚图

| 连接器                         | 引脚数 | 当前支持内容                            |
| ------------------------------ | -----: | --------------------------------------- |
| USB Type-A 2.0                 |      4 | VBUS、D+、D−、GND                       |
| USB Type-A 3.0 / USB 3.1 Gen 1 |      9 | USB 2.0 基础引脚与 SuperSpeed 差分对    |
| USB Type-C                     |     24 | VBUS、GND、USB 2.0、SuperSpeed、CC、SBU |

引脚使用稳定编号、信号名称、类别、说明和 SVG 坐标定义。类别颜色在图示、图例、引脚详情和功能结果中保持一致。

### 双向查询引擎

`src/data/` 是唯一事实来源，`src/lib/lookup.ts` 提供不依赖 UI 状态的纯函数：

- `getFunctionsForPin(connectorId, pinId)`：从引脚找到相关功能；
- `getPinsForFunction(connectorId, functionId)`：从功能找到当前接口上的引脚；
- `getFunctionsForConnector(connectorId)`：只显示当前接口真正支持的功能。

目前录入的功能包括基础供电、USB 2.0 数据、SuperSpeed 数据、USB PD 协商、DisplayPort Alt Mode 和模拟音频附件。复用引脚和需要额外协商的行为会在功能备注中明确说明。

### 交互与可访问性

- 切换接口会清除之前的引脚和功能选择；
- 点击或使用 Enter / 空格键均可激活引脚；
- 引脚和连接器标签提供 `aria-label`、`aria-selected` 或 `aria-pressed` 状态；
- 小屏幕上引脚图保持可横向查看，详情和功能列表改为单列布局。

## 代码结构

```text
src/
├── data/
│   ├── connectors/       # USB-A 2.0、USB-A 3.x、USB-C 引脚事实数据
│   ├── functions/        # 功能到引脚的映射
│   ├── categories.ts     # 类别颜色和显示名
│   ├── types.ts          # Pin / Connector / UsbFunction 类型
│   └── connectors.test.ts
├── lib/
│   ├── lookup.ts         # 双向查询纯函数
│   └── lookup.test.ts
├── components/           # 连接器标签、SVG 引脚图、详情和功能选择器
├── i18n.ts               # 中英文界面和 USB 技术文案
├── App.tsx
├── App.test.tsx
├── index.css
└── main.tsx
```

工程使用 React 18、TypeScript、Vite、Vitest、React Testing Library、ESLint 和 Prettier。视觉样式本次采用原生 CSS 变量实现，以减少 MVP 的运行时依赖；`IMPLEMENTATION.md` 中的 Tailwind 仍可作为后续样式重构选项。

## 验证结果

当前实现已验证：

- 18 个测试全部通过，覆盖数据完整性、双向查询、SVG 引脚点击 / 键盘交互、语言切换和核心页面流程；
- 覆盖率为 97.29% statements、92.70% branches；`data/connectors`、`data/functions` 和 `lib` 的核心逻辑接近完整覆盖；
- ESLint 通过；
- TypeScript 项目引用检查通过；
- Vite 生产构建通过，输出到 `dist/`；
- Prettier 格式检查通过。

## 数据准确性与安全边界

USB 引脚和电气协议信息可能直接影响维修判断。数据录入和使用应遵循以下原则：

1. 以 USB-IF 规范和可追溯的技术资料为依据；
2. 将连接器外形、引脚编号、信号角色和协议行为分开理解；
3. “可能含义”不等于确定结论；
4. 不把静态电压读数或指示灯当作完整协议分析；
5. 电子测量应使用合适的仪器，并遵循安全操作流程。

本工具用于参考和学习，不能替代正式规范、协议分析或符合安全要求的维修流程。

## 后续路线

- **阶段二：知识体系**：标准演进、供电 / 数据体系、Type-C 机制和可搜索术语表；
- **阶段三：检测与排障**：检测仪状态对照、故障速查和“仅供参考方向”提示；
- **阶段四：扩展工具**：Micro-USB、Mini-USB、Type-B、PD 计算器、正反插模拟器、打印速查卡和自测题。

工程实现规划文件 `IMPLEMENTATION.md` 仅保留在本地，不纳入版本控制。
