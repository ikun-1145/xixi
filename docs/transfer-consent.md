# 个人信息出境授权联调说明

2026-12-20 未生效草案。个人信息处理者法定全称待正式确认，拟生效日期正式发布时确定。公开联系 support@sunland.dev。

- 同一交付还需要 sunland-ai-dart 的授权网关、Flutter、协议资产和账本迁移。正式发布前审核接收方、必要性、留存和合规路径。单独同意不能替代其他义务。
- 由配套仓库的 `docs/legal/identity.json` 维护主体、服务名、支持邮箱与日期。两仓库分别检出后，在配套仓库执行 `python3 tool/sync_legal.py /path/to/xixi` 校验。仅在首次迁移尚未应用的草案阶段可以加 `--write-unapplied-draft` 更新资产、静态页和哈希。已应用后必须另加迁移并升级受影响协议版本。
- `privacy.html`、`transfer.html` 支持 lang=zh、en、ja。无本机授权提示的旧会话先到 consent.html，用户可主动查验。域名首次连接已让边缘网络看到来源地址。跨设备在重新进入前台和前台每分钟检查，后台请求仍需服务端逐次检查。
- 手机号验证由独立 phone-auth 接管。人机验证通过后才查旧同意，校验阶段核对原声明，注册须有明确注册意图和匹配平台的手机号证明。登录校验只查已存在账号。手机号注册 RPC 在同一事务中调用原注册函数和授权账本，保留原操作号、风控、验证码、限额和开关。
- 网站账户删除的邮箱验证码与 Edge Function 都用已有授权模式，不能建号。不要单独上线新版发码端，否则老版验码会不匹配。未经授权不要执行生产变更。
- 未来经批准后先部署网关仓库的 20261220063351 账本迁移，再部署本仓库的 20261220235959 包装函数。前两份迁移只准备账本和手机号包装函数。20261221003000 开始限制已有数据库令牌，必须与两端、注销函数、网关和 phone-auth 协同切换并提前安排停机或另行设计分阶段启用。无授权的老客户端将收到 428。禁止回填虚假授权。恢复时保留账本和撤回记录，暂停依赖服务，不能直接回退到绕过校验的旧代码。

## 验证

在本仓库安装已有依赖后运行以下本地检查。浏览器测试另需 Playwright 和 Chromium，外部请求由夹具处理。

```sh
node tests/consent-documents.mjs /path/to/sunland_ai_app
node tests/phone-consent-db.mjs /path/to/sunland_ai_app
node tests/consent-browser.mjs
node --test tests/transfer-consent.test.mjs tests/phone-auth-routes.test.mjs tests/phone-unified-auth.test.mjs tests/ai-account-delete-authorize.test.mjs
npm test
```

联合数据库测试使用 PGlite 并模拟既有手机号身份函数。浏览器用例覆盖到发码、验码、提交注册和模拟授权服务，未接通生产短信、邮件和数据库。

## 2026-12-21 安全复核

保持未生效草稿。配套 [Flutter 与网关 PR 56](https://github.com/ikun-1145/sunland-ai-dart/pull/56) 的 docs/legal/review-20261221.md 记录证据和阻塞项。两仓还需按顺序审查 20261221003000、20261221003100、20261221003320、20261221003542 和 20261221004000。会员查询在缺少有效授权时不返回有效权益，不改实际会员状态或额度。Web 增加授权撤回后的请求取消、令牌清理、实时断连和浏览器后退复核。旧客户端过渡、公开头像、独立服务、旧事务快照和实际设备抓包尚未验收，禁止据此直接上线。

## 切换与回退

配套网关 docs/legal/technical-1221.md 记录隔离演练。两份准备脚本不能作为开放流量的依据。受保护流量和旧注册路径需在切换前停止接入。剩余五项、所有网关、旧邮件函数和两个客户端准备就绪后才可恢复。旧版 2.2.0 无法自行补授权。保留登录资料，提示升级后补授权。不得把刷新 428 当作注销、自动注册或重试发码。故障时保留账本并维持拒绝访问，禁止重新开放旧接口。

私有测试使用配套 Git 历史和安装好的 Worker 依赖，按 source-provenance.json 提取已审查版本并继续校验原始摘要。Node 仅为未调用的管理入口提供 WorkerEntrypoint 基类，非真实边缘运行环境。独立构建仅压缩空白，冻结基线和 36% 上限保持不变。不要用历史 controlled 配置发布。
