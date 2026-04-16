---
# 全域規則，無 paths 限制
---

# 安全性規則

## 環境變數與金鑰

- `SUPABASE_SERVICE_ROLE_KEY` 屬高權限金鑰，**禁止 commit 至版控**
- **禁止將金鑰記錄於 log**（`console.log`、錯誤訊息等）
- 所有敏感設定只能從環境變數讀取（`.env`，不納入版控）
- 程式啟動時若缺少必要環境變數應立即 throw Error（已在 `src/config/supabase.ts` 實作）

## 輸入驗證

- 所有來自 `req.body`、`req.params`、`req.query` 的值都是不可信任的外部輸入
- 字串必填欄位：驗證非空且 trim 後非空字串，再傳入 Supabase
- UUID 參數（`req.params.id`）：由 Supabase 過濾無效格式，不需手動驗證格式

## SQL Injection 防護

- 所有資料庫操作使用 `@supabase/supabase-js` SDK 的 parameterized query（`.eq()`、`.insert()` 等）
- **禁止使用字串拼接建構 SQL**
- 禁止使用 `.rpc()` 傳入未經驗證的使用者輸入

## CORS

- CORS `origin` 從 `FRONTEND_URL` 環境變數讀取，預設 `http://localhost:5173`
- **禁止設定 `origin: '*'`**（Service Role Key 在後端，但仍應限制來源）
- 正式環境 `FRONTEND_URL` 必須設定為實際前端網域

## Express 安全

- 禁止在錯誤回應中洩漏 stack trace 或內部路徑
- Supabase 錯誤回傳 `error.message` 時，確認內容不含敏感資訊（DB connection string 等）
- 未來如需認證，使用 Supabase Auth middleware，禁止自行實作 JWT 驗證邏輯
