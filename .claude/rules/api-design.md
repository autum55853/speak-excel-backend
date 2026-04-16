---
paths:
  - "src/routes/**"
---

# API 設計規則

## 回應格式

- 成功建立資源：回傳 **201** + 新建立的物件 JSON
- 成功但無回傳內容（刪除、更新）：回傳 **204** No Content
- 資源不存在：回傳 **404** + `{ "error": "..." }`
- 唯一性衝突（如量具名稱重複）：回傳 **409** + `{ "error": "..." }`
- 請求參數錯誤：回傳 **400** + `{ "error": "..." }`
- Supabase 內部錯誤：回傳 **500** + `{ "error": error.message }`
- 錯誤回應統一使用 `{ "error": "..." }` 格式，禁止使用 `{ "message": "..." }`

## 路由結構

- 所有業務路由掛載於 `/api/` 前綴下（`/health` 除外）
- 路由檔案只負責 HTTP 處理，禁止在 `src/index.ts` 內寫業務邏輯
- 每個資源對應一個路由檔案（`src/routes/{resource}.ts`），export named `{resource}Router`

## 輸入驗證

- 字串欄位必填時：檢查 `!value?.trim()`，回傳 400
- 必填欄位驗證在 Supabase 呼叫之前執行
- 不重複 DB 已有的 constraint 驗證（如 UNIQUE）——讓 DB 報錯後判斷 error code 回傳對應 HTTP status

## Supabase 錯誤碼對應

| Supabase error.code | 情境 | HTTP Status |
|---------------------|------|-------------|
| `PGRST116` | 查詢單筆但無結果（`.single()` 找不到） | 404 |
| `23505` | UNIQUE 約束衝突 | 409 |

## 新增路由步驟

1. 在 `src/routes/` 建立新檔案
2. 在 `src/index.ts` import 並 `app.use('/api/{resource}', router)`
3. 更新 `CLAUDE.md` 的 API 端點表
4. 更新 `docs/FEATURES.md` 新增功能描述
