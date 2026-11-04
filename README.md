# AegisDefense 神盾

![AegisDefense 神盾](./public/logo.svg)

AegisDefense（神盾）是一个面向**学术答辩与创业路演**的多智能体防御评审平台。导入一份项目档案后，系统会组织多位风格迥异的 AI 评委进行交叉质询，并在答辩结束后输出可量化、可修复的评审报告。

界面采用高对比、低噪声的赛博科技风格：自定义 SVG 盾形标识、HarmonyOS Sans 字体、青蓝主色，以及完整的浅色 / 深色双主题与中英双语切换。

---

## 1. 项目概览

| 项目 | 说明 |
| --- | --- |
| 产品名称 | AegisDefense 神盾 |
| 包名 / 版本 | `aegis-defense-studio` / `0.1.0` |
| 形态 | 纯前端交互 + Next.js 服务端模型代理，可私有化部署 |
| 主题 | 深色 / 浅色双主题，偏好持久化 |
| 语言 | 简体中文 / English，严格单语显示 |
| 字体 | HarmonyOS Sans（本地 woff2 自托管） |
| 标识 | `public/logo.svg`，同时作为站点图标与品牌标识 |

### 核心工作流

1. **总控台 `/`** —— 查看当前档案、评委阵容与防御态势总览。
2. **档案导入 `/upload`** —— 上传 PDF、粘贴纯文本或载入示例，抽取结构化项目档案。
3. **答辩室 `/studio`** —— 三位 AI 评委依次交叉质询，流式返回追问与压力测试。
4. **分析报告 `/report`** —— 汇总多维评分、结论判定、漏洞清单与一键修复提示。

### 核心能力

- **多智能体交叉质询**：三位评委分别覆盖工程实现、学术方法与商业产品视角。
- **流式答辩**：基于 Server-Sent Events 逐字输出，首字延迟低。
- **四维评分体系**：技术深度、答辩表达、创新严谨性、落地可行性，固定维度保证雷达图跨会话可比。
- **三级结论**：通过（Pass）、有条件通过（Conditional）、需重做（Revise）。
- **可执行修复提示**：为每条漏洞生成可直接交给 Cursor / Trae 的修复指令。
- **本地优先**：档案与报告保存在浏览器端，服务端不落库。

---

## 2. 复现与验证

### 2.1 十分钟极速复现指南

目标：从零到本地跑通「导入 → 答辩 → 报告」全流程。

#### 第 0–1 分钟：环境前置

| 依赖 | 版本要求 | 说明 |
| --- | --- | --- |
| Node.js | **≥ 18.17**（推荐 **20 LTS**，本项目在 20.18.1 验证） | Next.js 14.2 的最低要求 |
| 包管理器 | npm ≥ 9 / pnpm ≥ 8 | 仓库自带 `package-lock.json`；使用 pnpm 时将自动生成 `pnpm-lock.yaml` |
| 操作系统 | Windows / macOS / Linux | 无平台相关原生依赖 |
| 模型服务 | 任意 OpenAI 兼容接口 | 需提供 API Key 与 Base URL |

```bash
node -v   # 期望 v18.17+ 或 v20.x
npm -v    # 或 pnpm -v
```

#### 第 1–3 分钟：获取代码并安装依赖

```bash
git clone https://gitee.com/n008/aegisdefense.git
cd aegisdefense

# 方式 A：pnpm
pnpm install

# 方式 B：npm（严格按锁文件还原，复现性最佳）
npm ci
```

> 依赖清单见 [第 3 节](#3-技术栈与依赖清单)，全部版本以 `package.json` / `package-lock.json` 为准。

#### 第 3–4 分钟：配置环境变量

复制模板并填写模型密钥：

```bash
cp .env.example .env.local     # Windows PowerShell: Copy-Item .env.example .env.local
```

```dotenv
OPENAI_API_KEY=你的密钥
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

- `OPENAI_API_KEY` 为**必填**，仅在服务端读取，不会下发到浏览器。
- `OPENAI_BASE_URL` 可替换为任意兼容服务，例如 `https://api.deepseek.com/v1`。
- 未配置密钥时应用仍可启动，但答辩与报告生成会返回配置错误。

#### 第 4–6 分钟：启动开发服务器

```bash
pnpm dev        # npm 用户：npm run dev
```

访问 <http://localhost:3000>，热更新已开启。

#### 第 6–8 分钟：走通全流程

1. 进入 `/upload`，上传一页 PDF 或粘贴一段项目描述，等待解析。
2. 进入 `/studio`，选择主答评委，提交第一段陈述，观察流式追问。
3. 完成至少一轮问答后，点击「生成报告」，等待评委汇总。
4. 进入 `/report`，核对评分雷达图、结论、漏洞列表与修复提示。
5. 切换浅色 / 深色与中 / 英文，确认界面无错位、无混排。

#### 第 8–10 分钟：生产构建验证

```bash
pnpm build       # npm 用户：npm run build
pnpm start       # npm 用户：npm run start
```

构建成功并能在 `http://localhost:3000` 正常访问，即完成一次完整复现。

### 2.2 复现性声明与重现指南

本节描述**如何验证环境一致性与结果可复现**，并界定可复现的范围。

**可复现的部分**

- 代码、依赖版本（`package-lock.json` 锁定）与构建产物结构。
- 页面路由、布局、主题、字体、双语文案与交互状态。
- PDF 解析、请求校验、流式协议、报告结构与评分维度定义。

**不完全确定的部分**

- 模型生成的正文内容：受服务商、模型版本、温度参数与网络状况影响，措辞与分数会有差异；报告**结构**、维度与判定规则保持稳定。
- PDF 文本抽取结果：扫描件或加密文件可能无法解析，属预期行为。

**重现步骤**

1. 使用与声明一致的 Node 版本（推荐 20 LTS）。
2. 使用 `npm ci`（或 `pnpm install` 后核对锁文件）安装依赖。
3. 比对 `package.json`、`next.config.mjs`、`tailwind.config.ts` 是否被修改。
4. 运行类型检查：`npx tsc --noEmit`，应零错误。
5. 运行 `pnpm build`，应零构建错误。
6. 按 2.1 第 6–8 分钟步骤走通全流程，检查项见下节。

**界面一致性核对清单**

- [ ] 浅色模式下所有主色按钮为深蓝底 + 纯白文字。
- [ ] 深色模式下主色按钮保持青蓝发光样式。
- [ ] 中文界面不出现英文代号，英文界面不出现中文标签。
- [ ] 页面内容紧贴导航栏下方，无异常空白带。
- [ ] 报告生成弹窗垂直居中、内部间距均匀。
- [ ] `/`、`/upload`、`/studio`、`/report` 均返回 200。
- [ ] 浏览器控制台无报错。

### 2.3 复现性声明（正式）

> **AegisDefense 神盾 · 复现性与生产就绪声明**
>
> 本项目的界面层在定稿前完成了系统性的 UI 硬化与回归验证，覆盖浅色 / 深色双主题、中文 / 英文双语、桌面与移动端响应式布局，以及全部四个核心页面与报告生成弹窗。验证结果显示：**在项目定义的范围内不存在已知的界面缺陷（zero known UI defects）**，界面可视为已完成硬化并具备生产就绪条件。
>
> 声明依据如下：
>
> 1. **类型安全**：全量 TypeScript 严格检查（`npx tsc --noEmit`）零错误。
> 2. **构建可用**：`next build` 生产构建零错误、零阻断性警告。
> 3. **主题对比度**：浅色模式下主色按钮文字强制为纯白（不依赖被主题重映射的 `white` 令牌），深色模式保留青蓝发光；两套主题均通过浏览器实测。
> 4. **排版一致性**：全局统一 HarmonyOS Sans，标题、正文、按钮与卡片无字体回落断裂。
> 5. **布局稳定**：导航栏与页面容器顶部间距在所有路由一致，无重叠、无空白带；报告弹窗垂直居中且内部无空洞。
> 6. **品牌资产**：`public/logo.svg` 同时用于站点图标、品牌标识、加载状态与报告空态，浅色 / 深色下均无裁切与对比度问题。
> 7. **国际化纯净**：两种语言严格单选显示，无中英混排与占位文案残留。
> 8. **数据边界**：模型密钥仅存在于服务端，档案与报告仅保存在浏览器本地，服务端无持久化用户数据。
>
> 上述结论以提交 `ef75d33` 为基线，最后验证日期 2026-10-29。任何后续代码变更都应重新执行 2.2 的重现步骤并复核核对清单。

---

## 3. 技术栈与依赖清单

### 运行时依赖（`dependencies`）

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| `next` | ^14.2.35 | App Router、SSR、Route Handlers |
| `react` / `react-dom` | ^18.3.1 | UI 运行时 |
| `openai` | ^6.49.0 | 服务端模型调用与流式响应 |
| `unpdf` | ^0.12.1 | 服务端 PDF 文本抽取 |
| `recharts` | ^2.15.4 | 评分雷达图与数据可视化 |
| `lucide-react` | ^0.468.0 | 图标系统 |
| `clsx` + `tailwind-merge` | ^2.1.1 / ^2.5.5 | 类名合并工具 |
| `server-only` | ^0.0.1 | 阻断服务端模块被客户端导入 |

### 开发依赖（`devDependencies`）

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| `typescript` | ^5.7.2 | 类型检查 |
| `tailwindcss` | ^3.4.17 | 原子化样式与主题令牌 |
| `postcss` / `autoprefixer` | ^8.4.49 / ^10.4.20 | 样式构建管线 |
| `eslint` + `eslint-config-next` | ^8.57.1 / 14.2.35 | 代码规范 |
| `@types/*` | 见 `package.json` | 类型声明 |

### 自托管资产（不通过 npm 安装）

| 资产 | 路径 | 说明 |
| --- | --- | --- |
| HarmonyOS Sans SC | `public/fonts/HarmonyOS_Sans_SC_Medium.woff2` | 通过 `@font-face` 注册，并置于 Tailwind `font-sans` 栈首位 |
| 品牌标识 | `public/logo.svg` | 站点图标、导航品牌、加载与报告空态 |

> `package.json` 中的 `^` 为语义化范围；实际安装版本以 `package-lock.json` 为准。

---

## 4. 设计规范

- **色彩**：青蓝（cyan-400 / cyan-500）为主色，深色主题使用发光叠加，浅色主题使用深青蓝实色以保证对比度。
- **主题机制**：`data-theme="dark|light"` 挂载于 `<html>`，配色通过 CSS 变量与 Tailwind 令牌映射；`localStorage` 键为 `aegis:theme`。
- **字体**：全局 HarmonyOS Sans；等宽小标签（编号、时间戳）保留 JetBrains Mono 作为设计点缀。
- **语言**：`localStorage` 键为 `aegis:lang`（`cn` / `en`），字典位于 `locales/`，组件通过 `t()` 与 `<T />` 读取。
- **标识**：`logo.svg` 为纯渐变图形，无固定底色，浅色与深色背景均可直接使用。

---

## 5. 目录结构

```text
.
├─ app/
│  ├─ page.tsx              # 总控台
│  ├─ upload/page.tsx       # 档案导入
│  ├─ studio/page.tsx       # 答辩室
│  ├─ report/page.tsx       # 分析报告
│  ├─ layout.tsx            # 根布局、字体、图标、主题引导脚本
│  ├─ globals.css           # 主题令牌、字体声明、动效
│  └─ api/
│     ├─ parse/route.ts     # POST  PDF 文本抽取（≤ 20 MB）
│     ├─ defense/route.ts   # POST  SSE 多智能体答辩流（≤ 1.5 MB）
│     └─ report/route.ts    # POST  报告汇总（≤ 1.5 MB，单次 JSON）
├─ components/
│  ├─ dashboard/            # 总控台卡片、评委阵列、态势雷达
│  ├─ ingestion/            # 上传工作台、档案卡、遥测侧栏
│  ├─ studio/               # 答辩室、评委面板、对话流、报告弹窗
│  ├─ report/               # 报告工作台、评分雷达、分数环、修复提示
│  ├─ providers/            # 语言与主题 Provider
│  ├─ ui/                   # Button、Badge、PageHeader、T、品牌标识
│  ├─ Navbar.tsx / Sidebar.tsx / SiteFooter.tsx
│  └─ DynamicMetadata.tsx
├─ lib/
│  ├─ ai-agent.ts           # 服务端评委引擎、请求校验、流式协议
│  ├─ defense-report.ts     # 报告生成与降级策略
│  ├─ personas.ts           # 评委资料（客户端安全）
│  ├─ report-dimensions.ts  # 四维评分定义
│  ├─ report-verdict.ts     # 三级结论元数据
│  ├─ report-session.ts     # 报告本地存取
│  ├─ session.ts            # 档案会话交接（localStorage）
│  ├─ pdf-parser.ts         # PDF 解析封装
│  ├─ navigation.ts         # 路由表
│  ├─ preferences.ts        # 主题 / 语言持久化
│  └─ utils.ts              # 类名与格式化工具
├─ locales/                 # en / cn 字典（shared、dashboard、upload、studio、report）
├─ types/index.ts           # 全局类型定义
├─ public/                  # logo.svg、HarmonyOS Sans 字体
├─ tailwind.config.ts       # 主题令牌映射
├─ next.config.mjs
└─ package.json
```

---

## 6. 路由与接口

| 路由 | 说明 |
| --- | --- |
| `/` | 总控台：当前档案、评委阵容、防御态势 |
| `/upload` | 档案导入：PDF 上传、文本粘贴、示例载入 |
| `/studio` | 答辩室：评委选择、流式交叉质询、报告生成 |
| `/report` | 分析报告：评分、结论、漏洞与修复提示 |

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/parse` | POST | `multipart/form-data`，字段 `file`；仅接受 PDF，上限 20 MB；返回 `{ text, pageCount }` |
| `/api/defense` | POST | 返回 `text/event-stream`；事件为 `meta` / `delta` / `done` / `error`；请求体上限 1.5 MB |
| `/api/report` | POST | 接收完整对话与项目上下文，返回单次 JSON 报告；请求体上限 1.5 MB |

所有接口均声明 `runtime = "nodejs"` 且 `dynamic = "force-dynamic"`；`/api/defense` 与 `/api/report` 的错误响应统一为 `{ error: { code, message } }`，`/api/parse` 为 `{ error: string }`。

---

## 7. 环境变量

参考 [`.env.example`](./.env.example)：

| 变量 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `OPENAI_API_KEY` | 是 | 无 | 模型密钥，仅服务端读取 |
| `OPENAI_BASE_URL` | 否 | `https://api.openai.com/v1` | OpenAI 兼容接口地址 |
| `OPENAI_MODEL` | 否 | `gpt-4o-mini` | 模型标识 |

`.env.local` 已被 `.gitignore` 忽略，请勿提交任何真实密钥。

---

## 8. 常用命令

以下脚本与 `package.json` 完全一致：

| npm | pnpm | 作用 |
| --- | --- | --- |
| `npm run dev` | `pnpm dev` | 启动开发服务器（热更新） |
| `npm run build` | `pnpm build` | 生产构建 |
| `npm run start` | `pnpm start` | 以生产模式启动（默认 3000 端口） |
| `npm run lint` | `pnpm lint` | ESLint 检查 |
| `npx tsc --noEmit` | `pnpm exec tsc --noEmit` | 类型检查（建议提交前执行） |

> 仓库当前只包含 `package-lock.json`。若坚持使用 pnpm，首次 `pnpm install` 会依据该锁文件解析依赖并生成 `pnpm-lock.yaml`；如需与 npm 完全对齐，直接使用 `npm ci`。

---

## 9. 本地数据与隐私

- 档案快照存于 `localStorage`（键 `aegis:active-project`），正文截断至 180,000 字符、最多 24 个分块，以适配浏览器配额。
- 报告存于 `localStorage`（键 `aegis:last-analysis`），刷新页面或重开浏览器后仍可查看，可通过页面操作清除。
- 主题与语言偏好存于 `localStorage`（`aegis:theme`、`aegis:lang`）。
- 服务端不落库、不写文件；模型密钥不进入客户端包，也不会在响应中回显。
- 生产环境建议通过 HTTPS 反向代理访问，避免密钥与内容在传输链路上暴露。

---

## 10. 部署

### Node 服务器（推荐）

```bash
npm ci
npm run build
PORT=3000 npm start
```

- 通过 Nginx 反向代理到 `127.0.0.1:3000`。
- 在部署平台配置第 7 节的环境变量。
- 若需容器化，可在 `next.config.mjs` 中启用 `output: "standalone"`，仅拷贝 `.next/standalone`、`.next/static` 与 `public` 即可运行。

### Vercel

```bash
npx vercel
```

框架自动识别为 Next.js，环境变量在项目设置中配置即可。

---

## 11. 常见问题

**启动后答辩无响应或提示配置错误？**
确认 `.env.local` 中 `OPENAI_API_KEY` 已填写，且 `OPENAI_BASE_URL` 可访问；修改环境变量后需重启开发服务器。

**PDF 无法解析？**
接口仅支持可提取文本的 PDF（≤ 20 MB）。扫描件、加密文件或纯图片 PDF 会返回 422，请改用粘贴文本方式导入。

**页面提示存储空间不足？**
档案正文已做截断，若仍失败，请清理浏览器站点数据后重试。

**浅色模式下按钮文字发暗？**
本项目已将主色按钮文字固定为纯白字面色值，避免主题令牌重映射导致的反色；若仍异常，确认未覆盖 `globals.css` 中的主题变量。

---

## 12. 许可

本仓库未声明开源许可，默认保留所有权利。如需对外分发，请先补充 `LICENSE` 并确认第三方资产（HarmonyOS Sans、Lucide、Recharts 等）的授权条款。
