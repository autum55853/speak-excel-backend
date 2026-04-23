# DEVELOPMENT.md

## 環境設定

1. 複製環境變數範本：
   ```bash
   cp .env.example .env
   ```

2. 填入 Supabase 資訊（從 Supabase Dashboard → Project Settings → API 取得）：
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

   > **常見錯誤：`SUPABASE_URL` 格式錯誤**
   >
   > `SUPABASE_URL` 必須是 **Project URL**（純 base URL），**不可加 `/rest/v1` 等路徑**：
   > - 正確：`https://xxxxxxxxxxxx.supabase.co`
   > - 錯誤：`https://xxxxxxxxxxxx.supabase.co/rest/v1`
   >
   > `@supabase/supabase-js` SDK 會自動組合完整路徑；若填入 REST API URL，SDK 呼叫時會得到 `Invalid path specified in request URL` 錯誤。

3. 安裝相依套件並啟動：
   ```bash
   npm install
   npm run dev
   ```

---

## 命名規則

| 類別 | 規則 | 範例 |
|------|------|------|
| 資料庫欄位 | snake_case | `checklist_id`, `sort_order` |
| TypeScript 介面欄位 | snake_case（對應 DB） | `created_at`, `gauge_id` |
| 路由檔案 | camelCase | `gauges.ts`, `checklists.ts` |
| 環境變數 | UPPER_SNAKE_CASE | `SUPABASE_URL` |

---

## 新增路由步驟

1. 在 `src/routes/` 建立新檔案（如 `users.ts`）
2. 在 `src/app.ts` 匯入並掛載：
   ```typescript
   import { usersRouter } from './routes/users.js'
   app.use('/api/users', usersRouter)
   ```
3. 更新 `CLAUDE.md` 的 API 端點表

---

## 測試

使用 **Vitest + supertest**，mock Supabase client 進行 HTTP 層測試。

```bash
npm test            # 單次執行
npm run test:watch  # 監聽模式
```

**架構重點：** Express app 定義在 `src/app.ts`（export `app`），`src/index.ts` 只做 `listen`。測試直接匯入 `app`，不啟動 server。

測試檔案與原始碼共置（co-located），命名為 `*.test.ts`，詳細規範見 `.claude/rules/testing.md`。

---

## 錯誤處理規範

| 情境 | HTTP Status |
|------|-------------|
| 成功建立 | 201 |
| 成功但無回傳內容（刪除/更新） | 204 |
| 請求參數錯誤 | 400 |
| 資源不存在 | 404 |
| 唯一性衝突（如量具名稱重複） | 409 |
| Supabase 內部錯誤 | 500 |
