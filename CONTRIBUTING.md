# 贡献指南

感谢你对 AI 需求引擎的关注！欢迎参与项目建设。

## 快速开始

1. Fork 本仓库
2. 克隆到本地：`git clone https://github.com/your-username/ai-requirement-engine.git`
3. 安装依赖：`pnpm install`
4. 配置环境：`cp .env.example .env.local` 并填入配置
5. 启动开发：`pnpm dev`
6. 打开 http://localhost:5000

## 开发规范

### 代码风格

- 使用 TypeScript 严格模式，所有函数参数和返回值必须标注类型
- 使用 pnpm 作为包管理器，禁止使用 npm 或 yarn
- 优先使用 shadcn/ui 组件（`src/components/ui/`）
- 使用 Tailwind CSS 编写样式，遵循现有设计风格
- 中文注释和文档，英文代码标识符

### 组件开发

```tsx
// 优先使用 shadcn/ui 基础组件
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
```

### 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 格式：

```
feat: 新增需求导出功能
fix: 修复验收状态未正确更新的问题
refactor: 优化侧边栏布局逻辑
docs: 更新 README 部署说明
chore: 升级依赖版本
```

### 分支管理

- `main` — 稳定版本，只接受 PR
- `dev` — 开发分支，日常开发基于此
- `feat/xxx` — 功能分支
- `fix/xxx` — 修复分支

## 提交 PR

1. 从 `dev` 创建功能分支：`git checkout -b feat/your-feature`
2. 编写代码，确保通过类型检查和 lint：
   ```bash
   pnpm ts-check
   pnpm lint
   ```
3. 提交代码，遵循提交规范
4. 推送到你的 Fork 仓库
5. 创建 Pull Request，描述：
   - 做了什么改动
   - 为什么需要这个改动
   - 如何测试
   - 是否有破坏性变更

## 报告 Bug

提交 Issue 时请包含：

1. 问题描述
2. 复现步骤
3. 期望行为
4. 实际行为
5. 运行环境（Node 版本、浏览器等）

## 功能建议

欢迎通过 Issue 提交功能建议，描述：

1. 你希望实现的功能
2. 使用场景
3. 期望的效果

## 代码审查

所有 PR 都需要通过代码审查，关注点：

- 代码逻辑正确性
- TypeScript 类型安全
- 性能影响
- 是否与现有功能冲突
- 代码风格一致性

## 许可

提交代码即表示你同意该代码将在 AGPL-3.0 协议下发布。
