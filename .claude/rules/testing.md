---
paths:
  - "tests/**"
  - "*.test.ts"
  - "*.spec.ts"
---

# 測試規則

## 測試框架（待導入）

尚未設定測試框架。導入時建議使用 **Vitest + supertest**（與 TypeScript ESM 相容性最佳）。

## 測試原則

- 測試必須打真實 Supabase 測試專案，**禁止 mock Supabase client**
  - 原因：mock 行為與真實 Supabase 不一致，曾導致 mock 測試通過但 production 失敗
  - 使用獨立的測試用 Supabase 專案，環境變數從 `.env.test` 讀取
- 每個測試前後需清理測試資料（使用 `beforeEach` / `afterEach`）

## 測試優先案例

| 測試案例 | 原因 |
|---------|------|
| `POST /api/gauges` 名稱重複 → 409 | DB UNIQUE 約束行為 |
| `DELETE /api/gauges/:id` → `gauge_id` 設為 NULL | ON DELETE SET NULL 行為 |
| `GET /api/checklists/:id` 不存在 → 404 | PGRST116 error code 處理 |
| `PUT /api/checklists/:id` rows 全量替換 | 舊 rows 必須被刪除 |
| `DELETE /api/checklists/:id` → cascade 刪除 rows | ON DELETE CASCADE 行為 |

## 撰寫新測試步驟

1. 測試檔案放在 `tests/` 目錄，命名為 `{resource}.test.ts`
2. 使用 `supertest` 建立 HTTP 請求，不直接呼叫路由函式
3. 測試前 insert 所需的前置資料，測試後 delete 清理
4. 更新 `docs/TESTING.md` 補充測試說明
