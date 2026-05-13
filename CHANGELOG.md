# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-01-16

### Added

- **AI 需求生成**：输入一句话，AI 自动生成完整需求文档（流式输出）
- **多轮对话**：支持上下文对话，逐步深化需求细节
- **用户认证**：注册、登录、JWT Token 认证机制
- **密码加密**：使用 bcrypt 加密存储密码
- **需求对接**：开发者可浏览待开发需求并接单开发
- **状态筛选**：支持按状态筛选需求（全部/待开发/开发中/待验收/已完成）
- **提交交付**：开发者完成开发后提交交付成果
- **验收流程**：创建者可验收通过或拒绝交付成果
- **需求交付**：查看已完成需求的交付内容，支持下载交付文档
- **响应式侧边栏**：支持展开/收缩，自适应布局
- **深色模式**：支持明暗主题切换
- **简化权限**：所有已登录用户可发布需求和接单开发
- **PostgreSQL 数据库**：Drizzle ORM 类型安全操作
- **Docker 部署**：支持 docker-compose 一键部署

### Changed

- 简化权限逻辑：移除角色区分，所有已登录用户均可发布需求和接单开发
- 验收流程优化：自动使用当前登录用户作为验收人，无需手动输入
- 用户显示优化：将 UUID 替换为更友好的显示方式
- 侧边栏布局优化：收缩按钮位置调整，视觉更加平衡

### Security

- JWT Token 认证机制
- bcrypt 密码加密存储
- API 接口身份验证中间件
