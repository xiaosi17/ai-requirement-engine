# AI 需求引擎

> 一句话描述需求，AI 自动生成完整需求文档，开发者接单交付，全流程闭环。

AI 需求引擎是专为创新者打造的桥梁，支持 AI 辅助生成需求文档、开发者接单开发、验收流程及成果交付。

## 核心特性

- **AI 需求生成** — 输入一句话，AI 自动生成结构化需求文档（流式输出，实时可见）
- **需求对接** — 开发者浏览待开发需求，一键接单开始开发
- **验收流程** — 创建者验收/拒绝交付成果，支持多轮迭代
- **成果交付** — 已完成需求集中展示，支持下载交付文档
- **简洁权限** — 所有用户可发布需求和接单开发，无角色区分
- **深色模式** — 支持明暗主题切换

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) |
| 前端 | React 19 + TypeScript 5 |
| UI | shadcn/ui + Tailwind CSS 4 |
| 数据库 | PostgreSQL + Drizzle ORM |
| AI | 大语言模型（流式 SSE 输出） |
| 认证 | JWT (jose) + bcrypt |
| 包管理 | pnpm |

## 快速开始

### 环境要求

- Node.js 24+
- PostgreSQL 15+
- pnpm 9+

### 1. 克隆项目

```bash
git clone https://github.com/your-username/ai-requirement-engine.git
cd ai-requirement-engine
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置环境变量

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的配置（详见 [.env.example](.env.example)）。

### 4. 初始化数据库

确保 PostgreSQL 服务已启动，项目首次运行时会自动创建数据表。

### 5. 启动开发服务器

```bash
pnpm dev
```

打开 [http://localhost:5000](http://localhost:5000) 查看应用。

### Docker 部署

```bash
docker compose up -d
```

详见 [docker-compose.yml](docker-compose.yml)。

## 项目结构

```
src/
├── app/
│   ├── (dashboard)/            # 仪表盘路由组
│   │   ├── requirements/       # 需求对接页面
│   │   └── delivery/           # 需求交付页面
│   ├── api/
│   │   ├── auth/               # 认证接口（登录/注册/验证）
│   │   ├── chat/               # AI 对话接口（SSE 流式）
│   │   └── requirements/       # 需求 CRUD + 状态流转接口
│   ├── layout.tsx              # 根布局
│   └── page.tsx                # 首页（需求提交）
├── components/
│   ├── ui/                     # shadcn/ui 基础组件
│   ├── Sidebar.tsx             # 侧边导航栏
│   └── AuthDialog.tsx          # 登录/注册对话框
├── contexts/
│   └── UserContext.tsx         # 用户状态管理
├── lib/
│   ├── api.ts                  # 带认证的 fetch 封装
│   ├── auth.ts                 # JWT 创建/验证
│   └── utils.ts                # 工具函数
└── storage/
    └── database/
        ├── requirementManager.ts   # 需求数据操作层
        └── shared/schema.ts        # 数据库 Schema 定义
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/verify` | Token 验证 |
| POST | `/api/chat` | AI 对话（SSE 流式） |
| GET | `/api/requirements` | 获取需求列表 |
| POST | `/api/requirements` | 创建需求 |
| GET | `/api/requirements/[id]` | 获取需求详情 |
| POST | `/api/requirements/[id]/start-development` | 开始开发 |
| POST | `/api/requirements/[id]/complete` | 提交交付 |
| POST | `/api/requirements/[id]/approve` | 验收通过 |
| POST | `/api/requirements/[id]/reject` | 拒绝验收 |

## 业务流程

```
需求方                            开发者
  │                                │
  ├─ 输入一句话需求                  │
  ├─ AI 生成需求文档 ──────────────→ ├─ 浏览待开发需求
  ├─ 确认发布（pending）             │
  │                                ├─ 一键接单（developing）
  │                                ├─ 完成开发，提交交付（reviewing）
  ├─ 验收通过 ───────────────────────┤
  │  （completed）                   │
  └─ 或拒绝，退回开发中              │
```

## 权限控制

| 操作 | 未登录 | 已登录 |
|------|--------|--------|
| 查看 pending 需求 | ✅ | ✅ |
| 查看非 pending 需求 | ❌ | 仅自己发布/开发的 |
| 创建需求 | ❌ | ✅ |
| 接单开发 | ❌ | ✅ |
| 提交交付 | ❌ | 仅当前开发者 |
| 验收/拒绝 | ❌ | 仅需求创建者 |

## 开发

```bash
# 开发模式
pnpm dev

# 类型检查
pnpm ts-check

# 代码检查
pnpm lint

# 构建
pnpm build

# 生产模式
pnpm start
```

## 贡献

欢迎贡献！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详情。

## 开源协议

本项目基于 [AGPL-3.0](LICENSE) 协议开源。

## 致谢

- [Next.js](https://nextjs.org)
- [shadcn/ui](https://ui.shadcn.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [Tailwind CSS](https://tailwindcss.com)
