# Vetrum 衡鉴

![Vetrum 衡鉴](./public/logo.svg)

仓库地址（Gitee）：<https://gitee.com/n008/aegisdefense>

Vetrum（衡鉴）是一个 AI 模拟答辩系统，面向学术答辩与创业路演。用户导入论文或项目材料（PDF / 文本），选择场景、严苛度与评委组后，由多位 AI 评委进行多轮质询，结束后编译出带四维评分、缺陷清单与结论的结构化报告，并归档到云端。

系统要解决的核心矛盾是：**大模型天然发散，而答辩要求收敛**。因此工程复杂度集中在一处——把生成能力限制在可控轨道内：服务端决定谁发言、何时追问、何时换人，模型只负责措辞。

### 核心能力

| 能力 | 实现位置 | 说明 |
| --- | --- | --- |
| 多评委轮转质询 | `lib/ai-agent.ts` `orchestrateDefenseStream` | 服务端控制发言权与交接 |
| 阶梯式追问 | `buildDeepInquiryDirective` / `decideDeepInquiry` | 三阶：基础验证 → 边界探针 → 脚手架 |
| 场景与严苛度校准 | `PRESSURE_OVERLAY` / `SCENARIO_OVERLAY` | 6 场景 × 3 档压力，联动评委组与评分权重 |
| 原文引用定位 | `lib/doc-reference.ts` + `DossierRail.tsx` | 评语中的引文跳转原文并高亮 |
| 结构化报告 | `lib/defense-report.ts` `normalizeReport` | 模型输出 JSON，服务端钳制与归一化 |
| 评委中心 | `lib/judges-db.ts` + `app/judges` | 系统评委 + 自定义评委与知识库 |
| 云端归档 | `app/api/report/route.ts` | 先落库再响应，本地队列兜底 |

### 运行形态

| 层 | 选型 |
| --- | --- |
| 前端 | React 18 / Next.js 14 App Router / TypeScript / Tailwind CSS / HeroUI |
| 服务端 | Next.js Route Handlers（Node runtime）、`server-only` 模块 |
| 模型 | 任意 OpenAI 兼容 Chat Completions；密钥存 `settings` 表，仅服务端读取 |
| 数据库 | Netlify DB（本地由 `@netlify/database` emulator / PGlite 提供，SQL 迁移） |
| 流式 | 手写 SSE（`text/event-stream`），客户端 `fetch` + `ReadableStream` |

界面为高对比、低噪声的科技风格，支持浅色 / 深色双主题与中英双语；可私有化部署。

技术文档（架构 / 意图控制 / 可复现性）：[`docs/TECHNICAL_DOCUMENTATION.md`](./docs/TECHNICAL_DOCUMENTATION.md)

---

## 1. 10 分钟极速复现指南

目标：从零到本地跑通「注册 → 配置模型 → 导入档案 → 答辩 → 报告」。

### 第 0–1 分钟：环境前置

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| Node.js | **≥ 18.17**，推荐 **20 LTS** | Next.js 14.2 的最低要求；开发脚本直接使用 `process.execPath` |
| npm | ≥ 9（或 pnpm ≥ 8） | 仓库含 `package-lock.json` |
| PostgreSQL | **不需要单独安装** | `scripts/dev.mjs` 会启动 Netlify DB 本地模拟器（PGlite，数据落在 `.netlify/database`） |
| 模型服务 | 任意 OpenAI 兼容接口 | 首屏不依赖；启动后在 `/admin` 填写 |
| 操作系统 | Windows / macOS / Linux | 无平台相关原生依赖 |

```bash
node -v   # 期望 v18.17+ 或 v20.x
npm -v
```

### 第 1–3 分钟：获取代码与安装依赖

```bash
git clone https://gitee.com/n008/aegisdefense.git
cd aegisdefense

npm ci          # 严格按锁文件还原，复现性最佳
# 或 npm install / pnpm install
```

所有依赖版本以 `package.json` 与 `package-lock.json` 为准（清单见第 2 节）。

### 第 3–4 分钟：环境变量

```bash
cp .env.example .env.local
# Windows PowerShell：
# Copy-Item .env.example .env.local
```

模板内容（全部可选，且**不包含模型密钥**）：

```dotenv
# 数据库由 scripts/dev.mjs 自动注入，无需填写
# NETLIFY_DB_URL=

# 逗号分隔的手机号：登录后固定授予管理员角色
VETRUM_ADMIN_PHONES=

# 短信验证码 HMAC 盐；生产环境务必设置
VETRUM_SMS_SECRET=

# 设为 1 时，即使生产环境也在接口响应中返回短信验证码（仅本地/演示）
VETRUM_SMS_DEBUG=
```

关键点：

- **模型配置不在环境变量里**。`OPENAI_API_KEY` 之类的旧变量已废弃，提供方配置统一存数据库 `settings` 表，由 `/admin → 设置` 管理（`lib/ai-config.ts` 明确不使用环境兜底）。
- `NETLIFY_DB_URL` 仅由运行时注入：本地是 `scripts/dev.mjs`，线上由 Netlify Database 注入。
- `.env.local` 已在 `.gitignore` 中，请勿提交真实密钥。

### 第 4–6 分钟：启动

```bash
npm run dev     # 等价于 node scripts/dev.mjs
```

启动顺序（脚本实际行为）：

1. 启动本地 PostgreSQL 模拟器，数据目录 `.netlify/database`；
2. 自动应用 `netlify/database/migrations` 下的迁移；
3. 以 `NETLIFY_DB_URL` 为环境变量 spawn `next dev`。

看到 `[dev] local PostgreSQL ready at …` 后访问 <http://localhost:3000>。

> 若 `npm run dev` 因本机 npm 包装损坏报 `Cannot find module 'node-gyp/bin/node-gyp.js'`，直接执行 `node scripts/dev.mjs` 绕过 npm，不需要修复依赖。

### 第 6–8 分钟：首次配置（只做一次）

1. 打开 `/login`，用手机号登录。开发环境短信功能默认关闭，**验证码会打印在服务端日志**（终端里可见）；也可以设置 `VETRUM_SMS_DEBUG=1` 从接口响应中获取。数据库中第一个注册的账号自动成为管理员，`VETRUM_ADMIN_PHONES` 中的号码也固定为管理员。
2. 进入 `/admin`：
   - **AI 设置**：填写 `apiKey`，按需修改 `baseUrl`（默认 `https://api.deepseek.com`）、`model`（默认 `deepseek-flash`）、`temperature`（默认 0.65）、`maxTokens`（默认 700）。
   - **功能开关**：确认 `features.ai` 已开启，否则答辩会返回 `AI_MAINTENANCE`。
   - 可选：在数据库外配置阿里云短信参数以启用真实短信登录。

### 第 8–10 分钟：走通全流程

1. **`/upload`**：上传 PDF 或粘贴文本，等待解析为结构化档案。
2. **`/studio`**：先完成「答辩场景校准」——选择场景（课程 / 毕设 / 大创 / 路演 / 期刊 / 自定义）与严苛度（温和引导 / 实战模拟 / 极限压力），确认后评委组按场景自动装配，开始首问。
3. 回答质询，观察三阶追问：基础验证 → 场景边界 → 脚手架（给 A/B 两条圆回角度）。
4. 点击生成报告，进入 **`/report`** 查看四维评分、结论、缺陷清单与修复建议；登录用户的报告会同步归档到数据库。
5. 可选验证：切换主题与语言；在 `/judges` 创建自定义评委并为其上传知识库文件；在 `/library` 查看历史报告。

### 第 10 分钟：生产构建验证

```bash
npm run build
npm run start        # 默认 3000 端口
```

构建通过且页面可访问即完成一次完整复现。

---

## 2. 依赖清单

### 运行时依赖

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| `next` | ^14.2.35 | App Router、Route Handlers、SSE |
| `react` / `react-dom` | ^18.3.1 | UI 运行时 |
| `@heroui/react` | ^2.7.11 | 组件库（按钮、弹窗、Toast 等） |
| `framer-motion` | ^11.18.0 | 过渡动画 |
| `openai` | ^6.49.0 | 服务端模型调用与流式输出 |
| `unpdf` | ^0.12.1 | PDF 文本抽取 |
| `@netlify/database` | ^1.1.0 | Netlify DB 运行时代理 |
| `pg` | ^8.23.1 | PostgreSQL 驱动 |
| `@alicloud/dypnsapi20170525` / `@alicloud/openapi-client` | ^2.0.0 / ^0.4.15 | 阿里云短信登录 |
| `recharts` | ^2.15.4 | 评分雷达图 |
| `lucide-react` | ^0.468.0 | 图标 |
| `clsx` + `tailwind-merge` | ^2.1.1 / ^2.5.5 | 类名合并 |
| `server-only` | ^0.0.1 | 阻断服务端模块被客户端导入 |

### 开发依赖

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| `typescript` | ^5.7.2 | 类型检查 |
| `@netlify/database-dev` | ^0.10.1 | 本地 PGlite 模拟器与迁移执行 |
| `tailwindcss` / `postcss` / `autoprefixer` | ^3.4.17 / ^8.4.49 / ^10.4.20 | 样式管线 |
| `@heroui/theme` | ^2.4.17 | HeroUI 主题 |
| `eslint` + `eslint-config-next` | ^8.57.1 / 14.2.35 | 代码规范 |
| `@types/node` / `@types/pg` / `@types/react` / `@types/react-dom` | 见 `package.json` | 类型声明 |

### 自托管资产

| 资产 | 路径 |
| --- | --- |
| HarmonyOS Sans SC | `public/fonts/HarmonyOS_Sans_SC_Medium.woff2` |
| 品牌标识 | `public/logo.svg` |
| 评委头像 | `public/*.png`（场景评委使用首字头像，不依赖图片） |

---

## 3. 技术栈与架构速览

| 层 | 选型 |
| --- | --- |
| 前端 | React 18、Next.js 14 App Router、Tailwind、HeroUI |
| 服务端 | Route Handlers（Node runtime）、`server-only` 模块 |
| 模型编排 | 十层 Prompt 装配、SSE 流式、三阶追问状态机 |
| 存储 | 浏览器 localStorage + Netlify DB（PostgreSQL / PGlite） |
| 鉴权 | 手机号 + 短信验证码，会话 cookie（`vetrum_session`） |

```
浏览器 ── fetch/SSE ──▶ Route Handlers ──▶ 模型（OpenAI 兼容）
   │                        │
   └─ localStorage          └─ Netlify DB（users / judges / reports / settings）
```

报告归档策略：`/api/report` 先写库再响应，返回 `archived`；未归档时客户端进入本地重试队列，因此「点结束答辩后关闭浏览器」也不会丢报告。

---

## 4. 目录结构

```text
app/
├─ page.tsx              总控台
├─ upload/               档案导入（PDF / 文本）
├─ studio/               答辩室（校准、质询、报告触发）
├─ report/               分析报告
├─ library/              报告档案库
├─ judges/               评委中心（系统评委 / 自定义评委 / 知识库）
├─ login/                登录与注册
├─ admin/                管理台（AI、短信、功能开关、用户、日志）
├─ video/                演示视频页
├─ layout.tsx            根布局、主题与语言引导
├─ globals.css           主题令牌、玻璃态、动效
└─ api/
   ├─ defense/route.ts   答辩流（SSE）
   ├─ report/route.ts    报告编译 + 归档
   ├─ reports/           报告读写（云端档案）
   ├─ parse/route.ts     PDF 文本抽取
   ├─ judges/**          评委 CRUD、知识库文件
   ├─ files/**           档案与原件
   ├─ logs/**            答辩日志
   ├─ auth/**            登录、注册、登出、心跳
   └─ admin/**           设置、用户、统计

components/               dashboard / ingestion / studio / report / judges / admin / ui
lib/                      AI 编排、报告、评委、存储、i18n（见技术文档）
locales/                  cn / en 字典
types/index.ts            跨层类型契约
netlify/database/         版本化 SQL 迁移
scripts/dev.mjs           本地启动（PGlite + Next）
docs/                     技术文档
public/                   字体、图标、头像
```

---

## 5. 路由与接口

### 页面

| 路由 | 说明 |
| --- | --- |
| `/` | 总控台：当前档案、评委阵容、态势概览 |
| `/upload` | 档案导入：PDF 上传、文本粘贴、示例 |
| `/studio` | 答辩室：场景校准、评委组、流式质询 |
| `/report` | 报告详情：四维评分、结论、缺陷与修复 |
| `/library` | 历史报告档案库 |
| `/judges` | 评委中心：系统评委、自定义评委、知识库文件 |
| `/login` | 手机号登录 / 注册 |
| `/admin` | 管理台：AI 与短信配置、功能开关、用户与日志 |
| `/video` | 演示视频 |

### 接口（节选）

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/defense` | POST | SSE：`meta` / `delta` / `handoff` / `done` / `error`；支持 `pressure`、`scenario`、`deepInquiry` |
| `/api/report` | POST | 单次 JSON 报告；先归档再响应，返回 `{ report, archived }` |
| `/api/reports` | GET/POST | 云端报告列表与上报（本地队列重试目标） |
| `/api/parse` | POST | PDF / 文本抽取 |
| `/api/judges` | GET/POST | 评委广场与创建 |
| `/api/judges/[id]/files` | POST/GET | 评委知识库文件上传与列表 |
| `/api/auth/*` | POST | 发送验证码、校验登录、登出、心跳 |
| `/api/admin/settings` | GET/PUT | 全局设置（含 AI 提供方） |

错误响应统一为 `{ error: { code, message } }`，错误码见技术文档 5.2。

---

## 6. 环境变量

| 变量 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- |
| `NETLIFY_DB_URL` | 否 | 由运行时注入 | 本地由 `scripts/dev.mjs` 注入；部署由 Netlify Database 注入 |
| `VETRUM_ADMIN_PHONES` | 否 | 空 | 逗号分隔手机号，登录后固定为管理员；首个注册账号也会自动成为管理员 |
| `VETRUM_SMS_SECRET` | 否 | 本地固定盐 | 验证码 HMAC 盐，生产必须设置 |
| `VETRUM_SMS_DEBUG` | 否 | 空 | `1` 时接口响应返回验证码，便于本地/演示登录 |

模型与短信的**业务配置不在环境变量中**，而是存 `settings` 表并在 `/admin` 管理：

| 配置项 | 默认值 |
| --- | --- |
| `ai.baseUrl` | `https://api.deepseek.com` |
| `ai.model` | `deepseek-flash` |
| `ai.temperature` | 0.65 |
| `ai.maxTokens` | 700 |
| `features.ai` | 开 |
| `guest.turnLimit` | 5 |
| `defense.minDialogueChars` | 120 |

---

## 7. 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 PGlite + 迁移 + Next dev（等价 `node scripts/dev.mjs`） |
| `npm run build` | 生产构建 |
| `npm run start` | 生产模式启动（默认 3000） |
| `npm run lint` | ESLint |
| `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` | 类型检查（不依赖 npm 包装） |
| `curl -I http://localhost:3000/studio` | 页面健康检查 |

本地数据库文件位于 `.netlify/database`。需要完全重置时，停止 dev 后删除该目录并重新启动即可（迁移会自动重建）。

---

## 8. 数据与隐私

| 数据 | 位置 |
| --- | --- |
| 当前档案（摘要、节选、图片） | 浏览器 localStorage |
| 场景 / 严苛度 / 评委阵容 | 浏览器 localStorage |
| 最近一次报告 | `vetrum:last-analysis` |
| 待上传报告队列 | `aegis.reports.pending` |
| 账号、会话、自定义评委、知识库、报告归档、设置 | Netlify DB |
| 模型密钥 | 数据库 `settings`，仅服务端读取 |

- 模型密钥不会进入客户端包，也不会在响应中回显。
- 访客模式有轮次上限（默认 5 轮），且只能使用系统评委。
- 报告归档针对登录用户；访客报告仅保存在本地。
- 生产部署请使用 HTTPS，避免会话 cookie 与内容在传输链路暴露。

---

## 9. 部署

### Node 服务器

```bash
npm ci
npm run build
PORT=3000 npm start
```

- 需要可达的 PostgreSQL，并以 `NETLIFY_DB_URL` 注入；启动前执行 `netlify/database/migrations` 下的迁移。
- 配置第 6 节环境变量；登录后到 `/admin` 填写 AI 提供方配置。
- 建议 Nginx 反向代理到 `127.0.0.1:3000`；SSE 需关闭缓冲（`proxy_buffering off`）。

### Netlify

框架自动识别 Next.js；Netlify Database 会自动提供 `NETLIFY_DB_URL` 并应用迁移。在站点设置中补充第 6 节环境变量即可。

---

## 10. 复现性与验证

**可复现**：代码与依赖版本、数据库迁移、页面与交互、请求校验、流式协议、报告结构与四维权重、结论阈值。

**不保证逐字一致**：模型措辞受服务商、模型版本与采样影响；系统保证的是结构、状态、分数与结论可复现。

**提交前检查**

```bash
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
npm run build
```

详细的确定性边界、意图控制策略与验证记录见 [`docs/TECHNICAL_DOCUMENTATION.md`](./docs/TECHNICAL_DOCUMENTATION.md)。

---

## 11. 常见问题

**启动报 `Cannot find module 'node-gyp/bin/node-gyp.js'`？**
本机 npm 包装损坏，直接运行 `node scripts/dev.mjs`，不需要重装依赖。

**答辩提示 AI 不可用？**
进入 `/admin` 检查 `features.ai` 是否开启、`ai.apiKey` 是否已填写；修改后无需重启（设置读库）。

**登录收不到验证码？**
开发环境短信默认关闭，验证码打印在服务端日志；或设置 `VETRUM_SMS_DEBUG=1` 通过接口响应获取。

**报告没有出现在档案库？**
确认已登录（访客报告只存本地）；若归档请求失败，登录后刷新会由本地队列自动重试。

**PDF 解析失败？**
仅支持可抽取文本的 PDF；扫描件、加密文件请改用粘贴文本。

**本地数据库损坏或想重来？**
停止 dev，删除 `.netlify/database`，重新 `npm run dev`。

---

## 12. 许可

本仓库未声明开源许可，默认保留所有权利。对外分发前请补充 `LICENSE`，并确认第三方资产（HarmonyOS Sans、HeroUI、Lucide、Recharts 等）的授权条款。
