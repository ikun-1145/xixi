# Sunland AI Web 开发规范

本文件为项目规则唯一入口。用户回复简体中文，技术准确、简洁自然。小任务读取相关代码；跨模块、认证、数据流或架构工作先查 `docs/project_overview.md`，并用当前源码、package.json、测试核实历史说明。`api.sunland.dev` 与 Flutter 客户端是外部契约边界。

## 产品与架构

- 长期目标是可独立推理、学习、记忆、解释的 AI 系统，而非固定 LLM 包装：优先模块化、低耦合、可解释、可扩展。解析、推理、知识、记忆、规划、工具、UI 分离；原生能力优先结构化数据与显式规则，外部模型通过可替换适配器接入。不要在 UI 组件中堆业务逻辑。
- 霜蓝 AI 自身人格温柔、友好、略可爱但不幼稚，适量表情；独立于开发助手和推理逻辑，以可调整人格模块实现，不能改变事实、置信度及推理结果。
- 原生 HTML/CSS/JS 延续现有模式，不擅自引入状态库或框架；响应式、PWA、触控、安全 DOM、六语言一致，避免布局跳动、溢出和不必要 DOM 重绘。保持接口、URL、会话及旧客户端兼容，明确加载/错误和异步竞态；验证输入、防 XSS，慎用 innerHTML。

## 高风险及 MCP

- 登录、Cookie/localStorage/token、API、表单、路由、CORS、Realtime、RLS、支付、Pro、用户数据需追踪调用方，按授权最小修改，不降低权限检查。Supabase 项目限定 `klyrasrqgxijwrxuoevj`，默认只读；Cloudflare/GitHub 写入需授权，禁止泄漏 PAT、OAuth、service-role、模型密钥。`.codex/config.toml` 中 MCP 非必需，连接失败不阻塞无关本地开发。

## 技能与协作

- 按需加载 `.agents/skills/`：`xixi-repo-orientation`（架构影响）、`xixi-frontend-workflow`（网页/UI/六语言）、`xixi-auth-data-safety`（认证、数据和权限）、`xixi-release-gate`（验收）。
- `.codex/agents/`：`system_architect` 只读分析，`frontend_engineer` / `backend_guardian` 单独实施，`qa_reviewer` / `security_reviewer` 只读审核。最多三个并发子代理，单工作区单写入者；复杂高风险任务先分析、一人实施、独立复核。子代理限明确文件和权限，不擅自提交、推送、部署、改生产数据/认证/RLS/schema 或真实支付。
- 遵循全局 Git 规范；核实最新 main、复用适配分支，隔离并发，独立功能获批准后 Squash Merge，不交叉合并；合并验收后仅清理已整合无用分支。主代理负责冲突、diff、验收和远端状态。

## 验收

- 先复现并定位根因、最小修复，不改无关系统或为了测试改变业务语义。审查实际 diff、`git diff --check`，共享前端或跨层 JS/HTML/CSS 修改跑 `npm test`，专项跑聚焦测试。修改 Skill 用 `skill-creator` 验证、TOML 修改解析并确认 Codex MCP 配置可加载。报告实际自动/人工检查及缺口，不虚报真机、OAuth、线上、部署或支付验证。
