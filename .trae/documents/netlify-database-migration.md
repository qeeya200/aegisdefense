# Netlify Database 迁移计划（SQLite → PostgreSQL）

## 1. 概要

按 Netlify 官方教程 [Switch to Netlify Database](https://docs.netlify.com/build/data-and-storage/netlify-database/switch-to-netlify-database/) 的三阶段模型，把本项目的数据层从 `better-sqlite3` 迁移到 **Netlify Database（PostgreSQL）**：

- 数据处理层改用 `pg` + 原生 SQL（保留现有 140 余条 SQL，只改占位符与执行方式）。
- 数据层全部由同步改为异步，调用点补 `await`。
- 新增 PostgreSQL baseline migration，由 Netlify 在部署时自动应用。
- 本地开发用 `@netlify/database-dev`（官方 PGlite 模拟器）随 `npm run dev` 自动启动，不依赖 Netlify CLI / psql / Docker。
- 不搬迁现有数据（本地 `data/vetrum.db` 为空），最终移除 `better-sqlite3`。

教程 Phase 1（建库 + baseline）、Phase 2（换代码 + 预览演练）、Phase 3（生产切换）中，Phase 1/2 的代码部分在本机完成；涉及 Netlify 账号的 `netlify database init`、预览分支、生产合并需用户登录后执行（命令见第 9 节）。

## 2. 已确认的决策

| 决策点 | 结论 |
| --- | --- |
| 驱动 | `pg` + 原生 SQL（不用 Drizzle） |
| 本地开发数据库 | `@netlify/database-dev` 模拟器，`npm run dev` 自动启动 |
| 旧数据 | 不搬迁；只写 baseline migration 建结构 |
| SQLite | 迁移完成后移除 `better-sqlite3` 与 `@types/better-sqlite3` |

## 3. 现状分析

### 3.1 数据层

| 文件 | 现状 |
| --- | --- |
| [lib/db.ts](file:///d:/Desktop/aegisdefense/lib/db.ts) | `better-sqlite3` 连接（globalThis 缓存）、`journal_mode=WAL`、`PRAGMA user_version`、12 张表的 `CREATE TABLE`、settings JSON 读写 |
| [lib/auth.ts](file:///d:/Desktop/aegisdefense/lib/auth.ts) | session / 用户 / 登录记录 / presence，全部同步 SQL |
| [lib/cloud.ts](file:///d:/Desktop/aegisdefense/lib/cloud.ts) | files / file_originals(BLOB) / reports / defense_logs，全部同步 SQL |
| [lib/sms.ts](file:///d:/Desktop/aegisdefense/lib/sms.ts) | sms_codes 限流与校验，全部同步 SQL |
| [lib/judges-db.ts](file:///d:/Desktop/aegisdefense/lib/judges-db.ts) | judges / judge_files / judge_usage，全部同步 SQL，含 `LIKE` 搜索 |
| [lib/ai-config.ts](file:///d:/Desktop/aegisdefense/lib/ai-config.ts) / [lib/judge-rag.ts](file:///d:/Desktop/aegisdefense/lib/judge-rag.ts) | 间接依赖上述同步函数 |

- 直接 `getDb()` 的额外文件：`app/api/admin/stats/route.ts`、`app/api/admin/users/route.ts`、`app/api/admin/users/[id]/route.ts`、`app/api/admin/users/[id]/content/route.ts`、`app/api/auth/me/route.ts`。
- 同步调用面：约 94 处，分布在 32 个文件；其中 3 个 Server Component 需要改为 `async`（`app/admin/page.tsx`、`app/library/page.tsx`、`app/login/page.tsx`）。
- SQLite 专有语法：`AUTOINCREMENT`、`PRAGMA`、`?` 占位符、`result.changes`、`LIKE`（SQLite 对 ASCII 大小写不敏感）。未使用 `json_extract`、`last_insert_rowid`、`INSERT OR IGNORE`、事务。

### 3.2 环境事实

- Node `v20.18.1`；未安装 `netlify` CLI / `psql` / Docker；无 `.netlify` 目录、无 `netlify.toml`（项目尚未关联 Netlify 站点）。
- `data/vetrum.db` 全部表 0 行，`user_version=2`。
- 存在 `.env.example` / `.env.local`，其中 `VETRUM_DB_PATH` 只用于 SQLite。
- `@netlify/database@2.0.3`、`@netlify/database-dev@1.0.2`、`pg@8.23.1` 均可从 npm 获取。

## 4. 目标结构

```
netlify/database/migrations/
  0001_baseline/
    migration.sql            # Netlify 部署时自动应用；本地由 dev 脚本应用

scripts/
  dev.mjs                    # 启动本地 PostgreSQL 模拟器 → 应用 migration → 启动 next dev

lib/db.ts                    # pg Pool + query/queryOne/execute/withTransaction + settings
lib/auth.ts                  # async
lib/cloud.ts                 # async
lib/sms.ts                   # async
lib/judges-db.ts             # async
lib/ai-config.ts             # async
lib/judge-rag.ts             # async
```

## 5. 实施步骤

### Step 1 — 依赖、脚本与配置

1. 卸载 SQLite：`npm uninstall better-sqlite3 @types/better-sqlite3`
2. 安装运行时依赖：`npm install @netlify/database pg`
3. 安装开发依赖：`npm install -D @netlify/database-dev @types/pg`
4. [package.json](file:///d:/Desktop/aegisdefense/package.json)：`"dev": "node scripts/dev.mjs"`（`build`/`start`/`lint` 不变）。
5. [next.config.mjs](file:///d:/Desktop/aegisdefense/next.config.mjs)：`serverComponentsExternalPackages` 移除 `"better-sqlite3"`，加入 `"pg"`、`"@netlify/database"`。
6. [.gitignore](file:///d:/Desktop/aegisdefense/.gitignore)：新增 `/.netlify/`（本地模拟器数据目录，禁止入库）。

### Step 2 — PostgreSQL baseline migration

新建 `netlify/database/migrations/0001_baseline/migration.sql`。目录名必须匹配 `<数字>_<小写 slug>`（Netlify 与模拟器都按此规则排序/识别）。

表、主键与索引（列名保持 snake_case 不变）：

| 表 | 主键 / 特殊列 | 索引 |
| --- | --- | --- |
| `users` | `id TEXT PK`、`phone TEXT UNIQUE`、`disabled INTEGER DEFAULT 0`；含 `avatar`、`last_seen_at`、`presence` | 无 |
| `sessions` | `token_hash TEXT PK`，`user_id` FK → users ON DELETE CASCADE | `(user_id)` |
| `sms_codes` | `id SERIAL PK` | `(phone, id)` |
| `login_records` | `id SERIAL PK`，`user_id` FK → users CASCADE | `(user_id, id DESC)` |
| `files` | `id TEXT PK`，`user_id` FK CASCADE | `(user_id, created_at DESC)` |
| `file_originals` | `file_id TEXT PK` FK → files CASCADE，`data BYTEA` | 无 |
| `reports` | `id TEXT PK`，`user_id` FK CASCADE，`file_id TEXT`（无 FK） | `(user_id, created_at DESC)` |
| `defense_logs` | 同上（`messages_json`） | `(user_id, created_at DESC)` |
| `judges` | `id TEXT PK`，`creator_id` FK CASCADE | `(creator_id, created_at DESC)`、`(is_shared, usage_count DESC)` |
| `judge_files` | `id TEXT PK`，`judge_id` / `user_id` FK CASCADE | `(judge_id, created_at DESC)` |
| `judge_usage` | `judge_id TEXT PK` | 无 |
| `settings` | `key TEXT PK`、`value TEXT` | 无 |

类型映射规则：

- 所有 `TEXT` 原样保留（时间戳继续存 ISO-8601 字符串，保证 `ORDER BY` / `>` 比较行为与现有代码一致）。
- 布尔语义列（`disabled`、`consumed`、`is_shared`）继续用 `INTEGER`（0/1），避免改动全部映射代码。
- SQLite `INTEGER PRIMARY KEY AUTOINCREMENT` → PG `SERIAL`（`int4`，node-pg 返回 `number`，与现有 `id: number` 类型一致；不用 `BIGSERIAL` 以免返回字符串）。
- `BLOB` → `BYTEA`；`pg` 对 `Buffer` 自动编码，读取时返回 `Buffer`。
- baseline 使用 `CREATE TABLE` / `CREATE INDEX`（不加 `IF NOT EXISTS`），保证结构漂移会立即暴露。

### Step 3 — 重写 [lib/db.ts](file:///d:/Desktop/aegisdefense/lib/db.ts)

删除 `better-sqlite3`、`databasePath()`、`migrate()`、`ensureSchema()`、`SCHEMA_VERSION`、`getDb()`。新增：

```ts
// 连接：globalThis 缓存，避免 dev HMR / 热重启创建多个 Pool
function createPool(): pg.Pool {
  return new pg.Pool({ connectionString: getConnectionString(), max: 5 });
}

// 占位符转换：把现有 SQL 的 ? 依次转成 $1..$n，跳过单引号字符串内容
function toPg(sql: string): string;

export async function query<T>(sql: string, params?: unknown[]): Promise<T[]>;
export async function queryOne<T>(sql: string, params?: unknown[]): Promise<T | null>;
export async function execute(sql: string, params?: unknown[]): Promise<number>; // rowCount ?? 0
export async function withTransaction<T>(
  fn: (tx: { query: typeof query; queryOne: typeof queryOne; execute: typeof execute }) => Promise<T>,
): Promise<T>;
```

- `connectionString` 用 `getConnectionString()`（`@netlify/database`）：它内部读取 `NETLIFY_DB_URL`，本地由 dev 脚本注入，Netlify 上自动注入。
- `getGlobalSettings()` / `saveGlobalSettings()` / `getAdminSettingsView()` 改为 `async`；settings 合并、脱敏逻辑不变。
- 删除 SQLite 注释，改为 PostgreSQL 描述。

### Step 4 — [lib/auth.ts](file:///d:/Desktop/aegisdefense/lib/auth.ts)

以下函数改 `async` 并 `await` 数据库调用：`createSession`、`getSessionUser`、`isUserDisabledByPhone`、`getGuestTurnLimit`、`setGuestTurnsUsed`、`getAuthContext`、`clearSession`、`markUserOffline`、`touchUserPresence`、`touchUserLogin`、`recordLogin`、`listLoginRecords`、`ensureUser`。

保持不变（纯函数）：`computePresence`、`normalizePhone`、`isValidMainlandPhone`、`maskPhone`、`isAdmin`。

关键改写：

- `ensureUser` 用单条原子 upsert，消除「先查后插」在并发下撞 `phone UNIQUE` 的竞态：

```sql
INSERT INTO users (id, phone, nickname, role, created_at, last_login_at, last_seen_at)
VALUES (?, ?, NULL, ?, ?, ?, ?)
ON CONFLICT (phone) DO UPDATE SET
  last_login_at = excluded.last_login_at,
  last_seen_at = excluded.last_seen_at,
  presence = NULL
RETURNING id, phone, nickname, role, avatar, last_seen_at, presence, disabled, created_at, last_login_at
```

- `listLoginRecords` 的 `id` 来自 `SERIAL`，直接是 `number`。
- `COUNT(*)`（`ensureUser` 判断首个用户）用 `Number(row.count)`。

### Step 5 — [lib/cloud.ts](file:///d:/Desktop/aegisdefense/lib/cloud.ts)

全部数据库函数改 `async`：`createFile`、`listFiles`、`getFileExport`、`ownsFile`、`saveFileOriginal`、`getFileOriginal`、`getFileProject`、`renameFile`、`deleteFile`、`createReport`、`listReports`、`getReportPayload`、`renameReport`、`deleteReport`、`createDefenseLog`、`listDefenseLogs`、`renameDefenseLog`、`deleteDefenseLog`、`getDefenseLogMessages`、`countUserContent`。

- `deleteFile` 的 3 条 DELETE 包进 `withTransaction`。
- `saveFileOriginal` 的 `INSERT ... ON CONFLICT(file_id) DO UPDATE` 语法 PG 兼容，保留；`Buffer` 直接作为 `BYTEA` 参数。
- `deleteReport` / `renameDefenseLog` / `deleteDefenseLog` 用 `execute` 的 `rowCount` 判断是否成功。
- `countUserContent` 用 `Number()` 转换计数。

### Step 6 — [lib/sms.ts](file:///d:/Desktop/aegisdefense/lib/sms.ts)

- `isSmsConfigured(settings: SmsSettings)` 改为必传参数、保持同步（唯一调用点在 `sendLoginCode` 内，已有 settings）。
- `sendLoginCode`、`verifyCode`、`assertRateLimits`、`storeCode` 改 `async` / `await`。
- `COUNT(*)` 结果用 `Number()`。

### Step 7 — [lib/judges-db.ts](file:///d:/Desktop/aegisdefense/lib/judges-db.ts)、[lib/ai-config.ts](file:///d:/Desktop/aegisdefense/lib/ai-config.ts)、[lib/judge-rag.ts](file:///d:/Desktop/aegisdefense/lib/judge-rag.ts)

- `judges-db.ts`：所有读写函数改 `async`；`normalizeJudgeInput` 保持同步。
- `mapRow` 改 `async`（内部 `fileCount` 需要 await）；`listPlaza`、`listSystemAndMine` 用 `Promise.all` 处理数组映射。
- 为避免 PG 网络往返造成 N+1，新增 `fileCountsFor(judgeIds: string[])`：`SELECT judge_id, COUNT(*) ... WHERE judge_id = ANY($1) GROUP BY judge_id`，两个列表函数一次取回文件数后传入 `mapRow`。
- 搜索条件 `LIKE` → `ILIKE`（`listPlaza` 的 name/bio/tags_json，`admin/users` 的 phone/nickname），保持 SQLite 原本的大小写不敏感行为。
- `incrementJudgeUsage` 的 `ON CONFLICT(judge_id) DO UPDATE` 保留。
- `ai-config.ts`：`getEffectiveProviderConfig()` 改 `async`。
- `judge-rag.ts`：`retrieveJudgeKnowledge()` 改 `async`，内部 `await getJudgeKnowledgeCorpus()`。

### Step 8 — 更新所有调用点（补 `await` / `async`）

Server Component（改为 `async function` 并 `await`）：

- [app/admin/page.tsx](file:///d:/Desktop/aegisdefense/app/admin/page.tsx)
- [app/library/page.tsx](file:///d:/Desktop/aegisdefense/app/library/page.tsx)
- [app/login/page.tsx](file:///d:/Desktop/aegisdefense/app/login/page.tsx)（`const guestLimit = await getGuestTurnLimit()`）

Route Handler（已 `async`，逐个补 `await`）：

- 认证：`app/api/auth/sms/route.ts`、`app/api/auth/verify/route.ts`、`app/api/auth/heartbeat/route.ts`、`app/api/auth/logout/route.ts`、`app/api/auth/me/route.ts`、`app/api/auth/logins/route.ts`
- 云内容：`app/api/files/route.ts`、`app/api/files/[id]/route.ts`、`app/api/files/[id]/original/route.ts`、`app/api/reports/route.ts`、`app/api/reports/[id]/route.ts`、`app/api/logs/route.ts`、`app/api/logs/[id]/route.ts`
- 评委：`app/api/judges/route.ts`、`app/api/judges/plaza/route.ts`、`app/api/judges/[id]/route.ts`、`app/api/judges/[id]/files/route.ts`、`app/api/judges/[id]/files/[fileId]/route.ts`、`app/api/judges/[id]/import/route.ts`
- 管理：`app/api/admin/stats/route.ts`、`app/api/admin/users/route.ts`、`app/api/admin/users/[id]/route.ts`、`app/api/admin/users/[id]/content/route.ts`、`app/api/admin/settings/route.ts`、`app/api/admin/files/[id]/download/route.ts`
- 答辩/报告：`app/api/defense/route.ts`、`app/api/report/route.ts`

特殊点：

- `app/api/admin/stats/route.ts`：把 `getDb()` 改成 `queryOne`，所有计数 `Number()`；可并发 `Promise.all`。
- `app/api/admin/users/route.ts`：`usage: await countUserContent(row.id)`，用 `Promise.all`；搜索改 `ILIKE`。
- `app/api/admin/users/[id]/route.ts`：`exists` 用 `queryOne`；禁用分支 3 条写操作包进 `withTransaction`；DELETE 用 `rowCount` 判断 404。
- `app/api/auth/me/route.ts`：`UPDATE users ...` 改 `execute`；`touchUserPresence` 加 `await`。
- `app/api/defense/route.ts`：`resolveJudges` 改 `async`（内部 `Promise.all` + `await getOwnedJudge` / `await retrieveJudgeKnowledge`），调用处 `await`；`getGlobalSettings`、`getEffectiveProviderConfig` 全部加 `await`（含流式回调内 `getEffectiveProviderConfig()`）。
- `app/api/report/route.ts`：`resolveReportJudges` 改 `async` 并 `await getOwnedJudge`，调用处 `await`。

### Step 9 — 本地开发启动脚本

新建 `scripts/dev.mjs`（ESM）：

1. `new NetlifyDB({ directory: ".netlify/database" })` → `await db.start()` 得到连接串。
2. `await db.applyMigrations("netlify/database/migrations")`（内部用 `netlify.migrations` 表记录已应用项，重复启动自动跳过）。
3. 打印连接串（便于调试）。
4. `spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev"], { stdio: "inherit", env: { ...process.env, NETLIFY_DB_URL: connectionString } })`。
5. 监听 `SIGINT` / `SIGTERM` / 子进程 `exit`，先 `db.stop()` 再退出，避免 Windows 端口/文件占用。

### Step 10 — 文档与注释清理

- [.env.example](file:///d:/Desktop/aegisdefense/.env.example)：删除 `VETRUM_DB_PATH`；把「stored in SQLite」「local SQLite settings table」改为 Netlify Database，并注明本地连接由 `npm run dev` 自动注入 `NETLIFY_DB_URL`。
- 更新 4 处过时注释：`lib/db.ts`、`lib/auth.ts`、`lib/ai-config.ts`、`lib/judges.ts`、`middleware.ts` 中的 "SQLite" 表述。
- 不修改 `.env.local`（本地私密文件），其中 `VETRUM_DB_PATH` 将不再生效。

## 6. 关键实现规则

1. **占位符**：新建 `toPg()` 扫描 SQL，仅在单引号字符串外把 `?` 依次替换为 `$1..$n`；现有 SQL 中的 `?` 不出现于字符串字面量，`''` 转义会自然成对跳过。
2. **计数**：node-pg 的 `COUNT(*)` 返回 `bigint` 字符串，所有使用处必须 `Number()`（共 7 处：auth、cloud、judges-db、sms、admin/stats）。
3. **布尔**：数据库中的 `0/1` 继续与 `=== 1` 比较；`pg` 对 `INTEGER` 返回 `number`。
4. **二进制**：`Buffer` ↔ `BYTEA` 由 `pg` 自动处理，`file_originals` 无需改上传/下载路由的 Buffer 逻辑。
5. **事务**：只有 `deleteFile` 与管理员禁用账号需要 `withTransaction`；其余单语句写入直接 `execute`。
6. **连接复用**：`globalThis.__vetrumPool` 缓存 Pool（`max: 5`），防止 dev 热更新泄漏连接；不实现 `ensureSchema`，schema 由 migrations 负责。
7. **错误语义**：`execute` 返回 `rowCount`，把原来的 `result.changes > 0` 改为 `count > 0`；`queryOne` 无行时返回 `null`。

## 7. 假设与限制

- 不保留 SQLite 回退路径（教程 Cleanup 阶段要求移除源库客户端；双 SQL 方言会显著增加维护成本）。
- 时间戳继续用 `TEXT` ISO 字符串而不是 `TIMESTAMPTZ`，避免 140 余处读取结果从 `string` 变 `Date` 的连锁改动。
- 已有生产数据不在本次范围（本地库为空，且 SQLite 在 Netlify 函数环境中无法持久化）。
- `@netlify/database` / `@netlify/database-dev` 声明 `node >=22.12.0`，本机为 `20.18.1`。npm 会给出 EBADENGINE 警告但仍安装；模拟器源码只使用 `fs/promises`、`net` 等通用 API，预期可运行。若 `npm run dev` 启动模拟器失败，备选方案是升级到 Node 22 LTS（需用户确认）。
- 生产环境的数据库 provisioning 依赖 Netlify 站点与账号，无法在本机自动完成。

## 8. 验证

### 8.1 静态检查

```powershell
npx tsc --noEmit
npm run lint
npm run build
```

要求：无类型错误；`build` 期间不连接数据库（所有涉库页面均已 `force-dynamic`）。

### 8.2 本地运行

1. `npm run dev` 后台启动，确认日志出现本地 PostgreSQL 连接串且无 migration 报错。
2. 重复启动一次，确认 migration 被跳过（无重复建表错误）。

### 8.3 功能冒烟（curl.exe）

1. `GET /api/auth/me` → 200，`guest.limit` 来自默认 settings。
2. 通过连接串把 settings 写入 `features.sms=false`（模拟维护模式），或直接 `POST /api/admin/settings`（需管理员）。
3. `POST /api/auth/sms` → 返回 `SMS_DISABLED` + `debugCode`（dev 环境），确认 `sms_codes` 写入成功。
4. `POST /api/auth/verify`（带 debugCode）→ 200 并下发 `vetrum_session`；确认 `users`、`sessions`、`login_records` 各新增一行。
5. 带 cookie：`GET /api/auth/logins`、`GET /api/admin/stats`、`GET /api/admin/users?query=...`、`GET /api/admin/settings`、`PUT /api/admin/settings`。
6. 评委：创建/编辑/删除评委、`GET /api/judges/plaza?query=`（验证 `ILIKE`）、上传知识文件并查询。
7. 云内容：创建 file/report/log，重命名、删除；上传 `file_originals` 后由管理员下载，确认二进制一致。
8. 页面：`/login`、`/admin`、`/library` 可正常渲染，无 500。

### 8.4 Netlify 预览/生产（用户执行）

见第 9 节命令；预览分支需完整点一遍登录、档案库、管理后台、评委。

## 9. Netlify 部署步骤（需用户登录）

```powershell
npx netlify-cli login
npx netlify-cli link              # 关联站点；首次可用 netlify init
npx netlify-cli database init     # 已安装 @netlify/database；不要创建示例数据
# 提交并推送分支 → 触发 Deploy Preview（自动应用 0001_baseline）
npx netlify-cli database status --branch <preview-branch>
# 预览验证通过后合并到生产分支；Netlify 在生产发布前应用 migration
npx netlify-cli database status
```

## 10. 回滚

- 合并前：直接放弃分支，生产仍用旧代码/旧库。
- 合并后：在 Netlify UI revert 该次合并并重新部署；数据库保留但不影响旧代码。
- 本地：删除 `.netlify/database` 目录即可回到全新库，下次 `npm run dev` 重新应用 baseline。

## 11. 风险

| 风险 | 处置 |
| --- | --- |
| Node 20 与模拟器 engines 不匹配 | 先实测；失败则升级 Node 22 LTS |
| 漏改同步调用导致 `Promise` 被当值使用 | `tsc --noEmit` 会报类型错误；逐文件排查 |
| `COUNT(*)` 字符串参与运算 | 统一 `Number()` 包裹 |
| `LIKE` 大小写行为变化 | 搜索统一改 `ILIKE` |
| 迁移文件命名不符合 Netlify 规则 | 使用 `0001_baseline/migration.sql`（`<数字>_<slug>`） |
| 本地库被提交 | `.gitignore` 增加 `/.netlify/` |
