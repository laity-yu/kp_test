# Hub UI vs Playground

## 目标 UX

| 区域 | 行为 |
|------|------|
| 左侧 | 产品线筛选 + 会话列表（`host.kv` 索引，按 `tag_product_line` / hook 维护） |
| 右侧 | 对话 + 文本类附件拼接进消息 |
| 鉴权 | 托管部署默认 **Cursor 登录**（与 Playground 相同 principal） |

## 入口 URL

| 环境 | URL |
|------|-----|
| 本地 `agent-sdk dev` | `http://127.0.0.1:3000/v1/channels/hub/` |
| 托管部署 | `https://<alias>/v1/channels/hub/`（deploy 成功后 CLI/MCP 返回的 `playgroundUrl` 同级域名） |
| 官方 Playground | `…/playground` — 无产品线侧栏，但可深链 `?sessionId=` |

## 与内置 Playground 的差异

- **Playground**：通用聊天、工具追踪、MCP；**没有**产品线侧栏。
- **Hub 静态页**（`public/hub/index.html`）：自定义两栏；会话列表走 `GET /v1/channels/hub/session-index`；聊天走标准 `POST /v1/session` + NDJSON stream。
- 右侧流式解析依赖事件类型；若 SDK 事件名变更，可仅用 Playground 或改 `index.html` 中 `streamSession`。

## 本地 smoke

```bash
cd product-testing-hub
npx --yes "@grok/agent-sdk@0.7.6" validate --dir .
npm run check
npx --yes "@grok/agent-sdk@0.7.6" login   # 若 whoami 无凭据
npx --yes "@grok/agent-sdk@0.7.6" dev --dir .
# 浏览器打开 http://127.0.0.1:3000/v1/channels/hub/
```

## 已知限制（MVP）

- 附件：仅可靠处理**文本**；二进制仅提示，完整上传可用 Playground 或 `store_upload` 工具（模型回合内）。
- 渠道 `POST /ingest` 在托管上固定 **202**，不适合需要同步 `sessionId` 的 UI；Hub 页已改用 `/v1/session`。
- **未**接 MySQL MCP / Project Store webhook（kickoff 后续项）；产出在 `artifacts/`（`export_testcases`）。
- 本 Cloud Worker **无法 git push**；源码在 Project Store，需在 Mac 上推 Git 后再 deploy。