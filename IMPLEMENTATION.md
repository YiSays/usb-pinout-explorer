# USB 引脚交互工具 — Implementation Plan

> 本文档是工程实现方案，配合此前讨论的产品/功能规划一起看。产品规划定的是"做什么、分几个阶段"；这份文档定的是"具体怎么写代码、怎么测试、怎么跑起来"。多次会话分批推进时，回来先看这份文档对齐当前进度。

## 0. 背景速览

工具定位：USB 引脚交互式百科与诊断工具（网页应用），服务新手到资深的全路线需求，核心是"引脚 ⇄ 功能"双向查询引擎。

已确定的产品结构（详见此前规划）：

- **五大模块**：连接器与引脚图 / 双向查询引擎（核心）/ 检测仪对照工具 / 知识库 / 资深工具箱
- **四个阶段**：阶段一 MVP（USB-A + USB-C + 双向查询）→ 阶段二 知识体系 → 阶段三 检测仪与故障排查 → 阶段四 拓展（旧接口、计算器等）

本文档从这个结构往下拆到工程任务层面。

> **当前实现进度（2026-08-11）**：阶段一 MVP 已完成。仓库已经从规划文档进入可运行的 React/Vite 工程；本文件第 9 节的阶段一清单记录了已落地内容，阶段二至四仍是后续工作。当前覆盖率为 97.29% statements、92.70% branches。

---

## 1. 技术栈选型

| 类别            | 选择                                  | 理由                                                                                         |
| --------------- | ------------------------------------- | -------------------------------------------------------------------------------------------- |
| 框架            | React 18 + TypeScript                 | 类型安全对这类工具特别重要——引脚/功能数据出一个拼写错误就是误导用户，TS 能在编译期抓住大部分 |
| 构建/开发服务器 | Vite                                  | 冷启动快、HMR 体验好，目前前端标准选择                                                       |
| 样式            | CSS 变量 + 原生 CSS（本次实现）       | 用设计令牌落地按类别配色和响应式布局；Tailwind 仍可作为后续替换方案                          |
| 测试框架        | Vitest + React Testing Library        | Vitest 原生集成 Vite（不用额外配置转译），API 与 Jest 兼容，学习成本低                       |
| Lint            | ESLint（typescript-eslint）+ Prettier | 类型检查之外再加静态规则检查；Prettier 管格式，两者分工不冲突                                |
| 包管理器        | npm（默认，可换 pnpm/yarn）           | 最通用，零额外安装门槛                                                                       |

环境要求：Node.js ≥ 18（LTS），npm 随 Node 自带。

---

## 2. 项目结构

```text
usb-pinout-explorer/
├── public/
│   └── favicon.svg
├── src/
│   ├── data/                     # 核心数据层——整个工具的"事实来源"
│   │   ├── types.ts               # Pin / Connector / UsbFunction 类型定义
│   │   ├── connectors/
│   │   │   ├── usbA2.ts
│   │   │   ├── usbA3.ts
│   │   │   ├── usbC.ts
│   │   │   └── index.ts
│   │   ├── connectors.test.ts     # 数据完整性测试
│   │   ├── functions/
│   │   │   └── index.ts           # 供电/数据/PD/AltMode 等功能定义
│   │   └── knowledge/             # 阶段二：知识库内容
│   ├── lib/
│   │   ├── lookup.ts               # 双向查询核心逻辑（纯函数）
│   │   └── lookup.test.ts
│   ├── components/                 # 当前 MVP 采用扁平组件文件
│   │   ├── ConnectorTabs.tsx
│   │   ├── PinDiagram.tsx           # SVG 图 + 可点击引脚
│   │   ├── PinDiagram.test.tsx
│   │   ├── FunctionPicker.tsx
│   │   ├── DetailPanel.tsx
│   │   └── Legend.tsx
│   ├── hooks/
│   │   └── useSelection.ts
│   ├── test/
│   │   └── setup.ts                # RTL/jest-dom 测试环境初始化
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── main.tsx
│   └── index.css
├── eslint.config.js
├── .prettierrc
├── vite.config.ts                  # 含 vitest 配置
├── tsconfig.json
├── package.json
└── README.md
```

设计原则：`data/` 是唯一事实来源，双向查询的两个方向（点引脚看功能 / 选功能看引脚）都从同一份数据算出来，不会出现两边对不上的情况；新增接口类型（比如阶段四的 Micro-USB）只需要在 `data/connectors/` 加文件，不用动 UI 逻辑。测试文件与被测代码同目录（`xxx.test.ts` 挨着 `xxx.ts`），是目前社区主流约定，方便维护时一起看。

---

## 3. 核心数据模型

```typescript
// data/types.ts
export type PinCategory =
  | 'power' // VBUS
  | 'ground' // GND
  | 'usb2-data' // D+/D-
  | 'superspeed-data' // TX/RX 差分对
  | 'config' // CC1/CC2
  | 'sideband' // SBU1/SBU2

export interface Pin {
  id: string // 如 "A4"，对应 USB-IF 官方编号
  label: string // 显示名，如 "VBUS"
  category: PinCategory
  voltageRange?: string
  description: string
  position: { x: number; y: number } // SVG 坐标
}

export type ConnectorId = 'usb-a-2.0' | 'usb-a-3.0' | 'usb-c'
// 阶段四追加: | 'micro-usb-2.0' | 'mini-usb' | 'usb-b'

export interface Connector {
  id: ConnectorId
  name: string
  pinCount: number
  pins: Pin[]
}

export interface UsbFunction {
  id: string // 如 "power-5v" / "pd-negotiation" / "video-dp-altmode"
  name: string
  category: string
  description: string
  // 同一功能在不同接口上对应的引脚不同，所以按 connectorId 分别列出
  requiredPins: { connectorId: ConnectorId; pinIds: string[] }[]
  notes?: string // 比如"复用引脚而非专属引脚"这类说明
}
```

示例（数据形状示意，不是完整数据——实际录入放到真正开始写代码那一步）：

```typescript
// data/connectors/usbC.ts
const usbC: Connector = {
  id: 'usb-c',
  name: 'USB Type-C',
  pinCount: 24,
  pins: [
    {
      id: 'A4',
      label: 'VBUS',
      category: 'power',
      voltageRange: '5V（标准）/ PD 协商后可变',
      description: '总线电源正极，四组 VBUS 之一，分摊大电流、保证接触可靠',
      position: { x: 120, y: 20 },
    },
    // ...其余 23 个引脚
  ],
}
```

---

## 4. 双向查询核心逻辑

```typescript
// lib/lookup.ts
import { connectors } from '../data/connectors'
import { usbFunctions } from '../data/functions'
import type { ConnectorId, Pin, UsbFunction } from '../data/types'

export function getFunctionsForPin(connectorId: ConnectorId, pinId: string): UsbFunction[] {
  return usbFunctions.filter((fn) =>
    fn.requiredPins.some((r) => r.connectorId === connectorId && r.pinIds.includes(pinId)),
  )
}

export function getPinsForFunction(connectorId: ConnectorId, functionId: string): Pin[] {
  const fn = usbFunctions.find((f) => f.id === functionId)
  const pinIds = fn?.requiredPins.find((r) => r.connectorId === connectorId)?.pinIds ?? []
  const connector = connectors.find((c) => c.id === connectorId)
  return connector?.pins.filter((p) => pinIds.includes(p.id)) ?? []
}
```

刻意写成不依赖 UI 状态的纯函数——这样测试的时候不用挂载组件，直接传参数断言返回值就行，跑得快也好维护。

---

## 5. 测试策略

### 5.1 数据完整性测试（最高优先级）

这是这个工具"专业、准确"这个定位的底线，必须测：

```typescript
// data/connectors.test.ts
import { describe, it, expect } from 'vitest'
import { connectors } from './connectors'
import { usbFunctions } from './functions'

describe('数据完整性', () => {
  it('每个 connector 的 pins 数量应与声明的 pinCount 一致', () => {
    connectors.forEach((c) => expect(c.pins.length).toBe(c.pinCount))
  })

  it('同一 connector 内不应有重复的 pin id', () => {
    connectors.forEach((c) => {
      const ids = c.pins.map((p) => p.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })

  it('function 引用的 pinId 必须真实存在于对应 connector', () => {
    usbFunctions.forEach((fn) => {
      fn.requiredPins.forEach(({ connectorId, pinIds }) => {
        const connector = connectors.find((c) => c.id === connectorId)
        pinIds.forEach((pid) => {
          expect(connector?.pins.some((p) => p.id === pid)).toBe(true)
        })
      })
    })
  })
})
```

### 5.2 单元测试（lib/lookup.ts）

```typescript
describe('getFunctionsForPin', () => {
  it('VBUS 引脚应能查到"供电"相关功能', () => {
    expect(getFunctionsForPin('usb-c', 'A4').map((f) => f.id)).toContain('power-5v')
  })
})

describe('getPinsForFunction', () => {
  it('"供电"功能应返回 VBUS 和 GND 引脚', () => {
    const categories = getPinsForFunction('usb-c', 'power-5v').map((p) => p.category)
    expect(categories).toEqual(expect.arrayContaining(['power', 'ground']))
  })
  it('不存在的 functionId 应返回空数组而不是抛错', () => {
    expect(getPinsForFunction('usb-c', 'not-a-real-function')).toEqual([])
  })
})
```

### 5.3 组件测试（React Testing Library）

覆盖核心交互路径，不追求 100% 覆盖：

- 点击某个引脚 → 详情面板显示该引脚的正确信息
- 从功能列表选一个功能 → 对应引脚在图上被正确高亮
- 切换 USB-A / USB-C 标签 → 视图正确切换、上一个选中状态被重置

### 5.4 无障碍检查

用 `eslint-plugin-jsx-a11y` 作为 lint 规则在开发时就拦住问题（比如引脚按钮缺 `aria-label`），不单独维护一套 a11y 测试套件，性价比更高。

### 5.5 覆盖率目标

`data/` 和 `lib/` 要求接近 100% 覆盖（这两块是准确性核心）；`components/` 关注关键交互路径，不强求满覆盖。

### 运行方式

```bash
npm run test            # 单次运行全部测试
npm run test:watch      # watch 模式，开发时常驻
npm run test:coverage   # 生成覆盖率报告
```

---

## 6. Lint 与格式化

```javascript
// eslint.config.js（flat config，ESLint 现行写法）
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'

export default tseslint.config(js.configs.recommended, ...tseslint.configs.recommended, {
  plugins: { react, 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
  rules: {
    ...reactHooks.configs.recommended.rules,
    ...jsxA11y.configs.recommended.rules,
  },
})
```

Prettier 负责格式化（缩进、引号、分号这类），用 `eslint-config-prettier` 关掉 ESLint 里和 Prettier 冲突的格式类规则，两者不互相打架。

```bash
npm run lint        # 检查
npm run lint:fix    # 能自动修的自动修
npm run format      # Prettier 格式化全部文件
```

---

## 7. 本地开发环境

```bash
npm install          # 首次拉依赖
npm run dev           # 启动本地开发服务器（Vite，默认 http://localhost:5173，改代码自动热更新）
npm run build         # 生产构建 → 输出到 dist/，纯静态文件
npm run preview       # 本地预览生产构建结果
```

纯前端项目，不需要后端、不需要数据库。`dist/` 里出来的是纯静态文件，之后想部署到哪儿都行（本地直接打开、GitHub Pages、Vercel、Netlify、自己的 NAS……都可以，到时候再选）。

`package.json` 里对应的 scripts：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc -b --pretty false"
  }
}
```

---

## 8. Git 与提交节奏建议

- `main` 分支保持随时可运行；每个阶段（甚至阶段内的每个模块）在独立分支开发，验收过了再合并，方便回滚
- 每次提交前手动跑一遍 `npm run lint && npm run test`，相当于给自己做一道最小化的"CI"
- commit message 建议按模块/任务拆小颗粒度（比如 `feat: usb-c pin data + integrity tests`），而不是一个阶段憋一个大 commit——后面回看历史或者定位问题会轻松很多

---

## 9. 分阶段工程任务清单

把产品阶段落到具体工程任务上，每个阶段都有明确的"验收标准"（Definition of Done）。

### 阶段一 · MVP（已完成）

- [x] 脚手架搭建：Vite + React 18 + TypeScript + ESLint / Prettier / Vitest
- [x] 定义核心类型 `data/types.ts`
- [x] 录入 USB-A 2.0 / USB-A 3.0 / USB-C 引脚数据
- [x] 定义核心功能集合（供电、USB2 数据、SuperSpeed 数据、PD 协商、视频输出、音频等）
- [x] 实现 `lib/lookup.ts` + 单元测试
- [x] `PinDiagram` 组件（SVG 绘制 + 点击 / 键盘交互）
- [x] `FunctionPicker` 组件（反向查询入口）
- [x] `DetailPanel` 组件
- [x] `ConnectorTabs` 组件（切换 USB-A / USB-C）
- [x] 数据完整性测试全部通过
- [x] 核心交互路径的组件测试

**验收标准**：`npm run dev` 本地打开，任意点引脚能看到正确说明；任意选功能能看到对应引脚高亮；`npm run test`、`npm run lint`、`npm run typecheck`、`npm run format:check` 和 `npm run build` 均已通过。

### 阶段二 · 知识体系

- [ ] `KnowledgeBase` 组件与内容数据结构
- [ ] 内容录入：标准演进对照 / 供电体系（快充协议 + USB PD）/ 数据体系 / Type-C 专属机制 / 术语表
- [ ] 术语表可搜索，且和模块二做交叉链接（比如看 PD 讲解时能跳去看 CC 引脚详情）

**验收标准**：知识库内容可浏览、可搜索，与引脚详情之间能相互跳转。

### 阶段三 · 检测仪与故障排查

- [ ] `DetectorPanel` 组件（模拟检测仪面板）
- [ ] "指示灯组合 → 可能含义"的数据与匹配逻辑 + 单元测试
- [ ] 常见故障速查表（不充电 / 不识别 / 掉速……对应查哪些引脚）

**验收标准**：能勾选/切换若干"检测到信号"的引脚组合，得到对应的可能含义提示，且明确标注"仅供参考方向"。

### 阶段四 · 拓展（可选，视需要再定优先级）

- [ ] Micro-USB / Mini-USB / Type-B 数据补全
- [ ] PD 电压电流速查计算器
- [ ] Type-C 正反插模拟器
- [ ] 可选：导出/打印速查卡、自测小测验

---

## 10. 开放决策点

以下几点先记录在这里，不阻塞这份文档本身，等你想清楚或者我们真正开始动手时再拍板：

- **样式方案**：阶段一已采用原生 CSS 变量；如果后续组件规模扩大，可以再评估 Tailwind 或 CSS Modules
- **包管理器**：默认 npm，习惯 pnpm/yarn 的话可以换
- **检测仪对照工具的设计方向**：还没确认你的检测仪是纯 LED 指示灯型还是带电压/电流数值显示——这会影响阶段三 `DetectorPanel` 具体怎么设计，阶段三开工前需要定下来
- **阶段一范围**：默认只做 USB-A + USB-C，Micro/Mini-USB 放阶段四；如果你想第一版就一起做也可以，只是数据录入量会更大
- **多语言**：默认先只做中文，英文如果需要可以作为阶段四的可选项

---

## 11. 附：初始化命令参考（阶段一已执行）

阶段一已经完成，不需要再次初始化。下面保留原始命令作为新环境复现时的参考；实际依赖和脚本以仓库中的 `package.json` 为准：

```bash
npm create vite@latest usb-pinout-explorer -- --template react-ts
cd usb-pinout-explorer
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom eslint-plugin-jsx-a11y eslint-plugin-react-hooks eslint-config-prettier prettier
npm run dev
```

本次实现没有执行 Tailwind 初始化命令，因为最终采用了原生 CSS 变量方案。
