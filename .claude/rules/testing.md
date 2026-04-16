---
paths:
  - "src/__tests__/**"
  - "*.test.ts"
  - "*.spec.ts"
---

# 測試規則

## 測試框架

**Vitest + supertest**（已設定，與 TypeScript ESM 相容）

```bash
npm test            # 單次執行所有測試
npm run test:watch  # 監聽模式
```

## 測試策略

- **Mock Supabase client**（`vi.mock('../config/supabase.js')`）
  - 測試目標：HTTP 層邏輯（狀態碼、回應格式、輸入驗證）
  - Express app 從 `src/app.ts` 匯入（已與啟動入口 `src/index.ts` 分離）
- 每個 `describe` 區塊的 `beforeEach` 呼叫 `vi.clearAllMocks()` 重置 mock 狀態

## 目錄與命名

- 測試檔案放在 `src/__tests__/`，命名為 `{resource}.test.ts`
- 使用 `supertest` 建立 HTTP 請求，不直接呼叫路由函式

## 測試案例覆蓋原則

| 測試案例 | 驗證重點 |
|---------|---------|
| `POST /api/gauges` 名稱重複 → 409 | Supabase error code `23505` 對應處理 |
| `POST /api/gauges` 名稱空白 → 400 | 輸入驗證（trim 後非空） |
| `GET /api/checklists/:id` 不存在 → 404 | Supabase error code `PGRST116` 對應處理 |
| `PUT /api/checklists/:id` rows 全量替換 → 204 | delete 舊 rows + update 主表兩步驟 |
| `DELETE /api/gauges/:id` → 204 | 無回傳內容的正確狀態碼 |

## 撰寫新測試步驟

1. 在 `src/__tests__/` 新增 `{resource}.test.ts`
2. 檔案頂部 `vi.mock('../config/supabase.js', ...)` mock supabase client
3. 針對每個路由 handler 覆蓋：正常路徑、驗證失敗、Supabase 錯誤三種情境
