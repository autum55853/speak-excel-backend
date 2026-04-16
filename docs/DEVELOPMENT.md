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
2. 在 `src/index.ts` 匯入並掛載：
   ```typescript
   import { usersRouter } from './routes/users.js'
   app.use('/api/users', usersRouter)
   ```
3. 更新 `CLAUDE.md` 的 API 端點表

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
