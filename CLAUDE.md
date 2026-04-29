# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 專案概述

**speak-excel-api** — CNC 工廠機台自主檢查表 API Server  
Express + TypeScript + Supabase PostgreSQL

前端專案位於 `../frontend`（Vue 3 + Vite）

## 常用指令

```bash
npm install              # 安裝相依套件
npm run dev              # 啟動開發伺服器（tsx watch，支援熱重載）
npm run build            # TypeScript 編譯至 dist/
npm run start            # 執行編譯後的正式版本
npm run typecheck        # 只做型別檢查，不產出檔案
npm test                 # 執行所有測試（單次）
npm run test:watch       # 執行測試（監聽模式）
npm test -- src/routes/gauges.test.ts   # 執行單一測試檔案
```

## 關鍵規則

- 環境變數必須在 `.env` 設定（參考 `.env.example`），`.env` 不納入版控
- Supabase 使用 **Service Role Key**（非 anon key），僅限後端使用，禁止寫死於程式碼
- Express app 定義在 `src/app.ts`，`src/index.ts` 只負責啟動 server（`listen`）
- 所有路由集中在 `src/routes/`，掛載於 `src/app.ts`（不是 `src/index.ts`）
- 型別定義集中在 `src/types/index.ts`，欄位名稱使用 `snake_case`（對應資料庫）
- 專案為 ESM（`"type": "module"`），TypeScript 內的 import 路徑一律加 `.js` 副檔名（例如 `import { supabase } from '../config/supabase.js'`）
- 功能開發請先建立 `docs/plans/YYYY-MM-DD-<feature>.md`；完成後移至 `docs/plans/archive/`
- 新增路由後須同步更新本檔案的 API 端點表及 `docs/ARCHITECTURE.md`

## API 端點

| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/health` | 健康檢查 |
| GET | `/api/gauges` | 取得所有量具 |
| POST | `/api/gauges` | 新增量具 |
| DELETE | `/api/gauges/:id` | 刪除量具 |
| GET | `/api/checklists` | 取得所有檢查表（不含 rows） |
| GET | `/api/checklists/:id` | 取得單一檢查表（含 rows） |
| POST | `/api/checklists` | 新增檢查表（含 rows） |
| PUT | `/api/checklists/:id` | 更新檢查表（rows 全部替換） |
| DELETE | `/api/checklists/:id` | 刪除檢查表 |
| GET | `/api/templates` | 取得所有模板元資料 |
| POST | `/api/templates` | 上傳模板（multipart/form-data，.xlsx）**〔暫停，程式碼已 comment out〕** |
| GET | `/api/templates/:id/file` | 下載模板 .xlsx 檔案 |
| DELETE | `/api/templates/:id` | 刪除模板（Storage + DB）**〔暫停，程式碼已 comment out〕** |

## 詳細文件

- `./docs/ARCHITECTURE.md` — 架構、目錄結構、DB Schema、請求流程
- `./docs/DEVELOPMENT.md` — 開發規範、命名規則、環境設定、錯誤處理
- `./docs/DEPLOYMENT.md` — Render 部署步驟、環境變數設定、CI/CD 說明
- `./docs/plans/` — 進行中的開發計劃
- `./docs/plans/archive/` — 已完成的開發計劃

## 必要遵守項目

- 型別定義集中在 `src/types/index.ts`，欄位名稱一律使用 `snake_case`，禁止在路由檔案內散落 interface
- 路由模組只負責 HTTP 處理，資料庫操作集中於路由中直接呼叫 supabase client，禁止在 `src/index.ts` 內寫業務邏輯
- 刪除量具時 `gauge_id` 設為 NULL（不影響已存在的檢查表），由 DB constraint 保證，程式碼不需額外處理
- 回應格式統一：成功建立回傳 201、成功但無內容回傳 204、衝突回傳 409、不存在回傳 404
- `SUPABASE_SERVICE_ROLE_KEY` 屬高權限金鑰，禁止 commit 至版控，禁止記錄於 log

## 測試

測試框架為 **Vitest + supertest**，測試檔案與原始碼共置（`src/routes/{resource}.test.ts`）。

Supabase client 以 `vi.mock()` mock 整個模組。由於 Supabase 採 chainable API（`.from().select().eq()`），mock 必須使用 `mockChain` helper 搭配 thenable 物件：

```ts
const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }))
vi.mock('../config/supabase.js', () => ({ supabase: { from: mockFrom } }))

function mockChain(result: { data?: unknown; error?: unknown }) {
  const chain: Record<string, unknown> = {}
  for (const method of ['select', 'insert', 'delete', 'eq', 'order', 'single', 'update']) {
    chain[method] = vi.fn(() => chain)
  }
  chain.then = (resolve: (v: unknown) => void) => resolve(result)
  return chain
}
```

路由內多次呼叫 `supabase.from()` 時，用 `mockReturnValueOnce` 依序設定各次回傳值。每個 `describe` 的 `beforeEach` 呼叫 `mockFrom.mockReset()`。
