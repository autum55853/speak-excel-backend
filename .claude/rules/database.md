---
paths:
  - "src/config/**"
  - "src/types/**"
  - "src/routes/**"
---

# 資料庫規則

## 欄位命名

- 所有 TypeScript interface 欄位使用 `snake_case`（對應 DB 欄位名稱）
- 禁止在路由檔案內散落 inline interface，型別定義集中於 `src/types/index.ts`
- UUID 欄位型別為 `string`（非 `UUID` 型別）

## Supabase Client

- `supabase` 單例從 `src/config/supabase.ts` import，禁止重複建立 client
- 使用 **Service Role Key**（`SUPABASE_SERVICE_ROLE_KEY`），永遠不使用 anon key
- 禁止將 Service Role Key hardcode 於程式碼，僅從環境變數讀取

## 查詢模式

- 查詢單筆使用 `.single()`，搭配 `PGRST116` error code 判斷 404
- 多表關聯查詢使用 Supabase 的 embedded select：`.select('*, related_table(*)')`
- 關聯表排序使用 `order('field', { referencedTable: 'table_name', ascending: true })`
- 刪除量具時不需要額外程式碼處理 `checklist_rows.gauge_id`——DB `ON DELETE SET NULL` 自動處理

## DB Schema 關鍵約束

| Table | 欄位 | 約束 | 程式處理方式 |
|-------|------|------|------------|
| `gauges` | `name` | UNIQUE | error.code `23505` → 回傳 409 |
| `checklist_rows` | `checklist_id` | ON DELETE CASCADE | 無需額外處理 |
| `checklist_rows` | `gauge_id` | ON DELETE SET NULL | 無需額外處理 |

## 新增型別步驟

1. 在 `src/types/index.ts` 新增 interface（欄位 snake_case）
2. 路由檔案 import 型別，禁止 inline 定義
