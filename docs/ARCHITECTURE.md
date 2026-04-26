# ARCHITECTURE.md

## 整體架構

```
speak-excel/
├── frontend/   Vue 3 SPA（呼叫此 API）
└── backend/    Express API Server（本專案）
                    └── Supabase PostgreSQL
```

---

## 目錄結構

```
backend/
├── src/
│   ├── index.ts          # 進入點：啟動 HTTP server（僅 listen）
│   ├── app.ts            # Express app 工廠：掛載路由、middleware（供測試匯入）
│   ├── app.test.ts       # 健康檢查端點測試
│   ├── config/
│   │   └── supabase.ts   # Supabase client 初始化（單例）
│   ├── routes/
│   │   ├── gauges.ts          # /api/gauges 相關路由
│   │   ├── gauges.test.ts     # 量具 API 單元測試
│   │   ├── checklists.ts      # /api/checklists 相關路由
│   │   ├── checklists.test.ts # 檢查表 API 單元測試
│   │   └── templates.ts       # /api/templates 相關路由（multer 上傳 + Storage）
│   └── types/
│       └── index.ts      # TypeScript 型別定義（對應 DB schema）
├── dist/                 # 編譯輸出（不納入版控）
├── .env                  # 環境變數（不納入版控）
├── .env.example          # 環境變數範本
├── vitest.config.ts      # Vitest 測試設定
├── package.json
└── tsconfig.json
```

---

## 資料庫 Schema

```sql
-- 量具表
CREATE TABLE gauges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 檢查表
CREATE TABLE checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 檢查表明細列
CREATE TABLE checklist_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id UUID REFERENCES checklists(id) ON DELETE CASCADE,
  sort_order INT NOT NULL,
  position VARCHAR(100),
  gauge_id UUID REFERENCES gauges(id) ON DELETE SET NULL,
  inspection_item TEXT,
  remark TEXT
);

-- 模板（元資料）
CREATE TABLE excel_templates (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(200) NOT NULL UNIQUE,
  filename      VARCHAR(255) NOT NULL,
  data_start_row INT NOT NULL DEFAULT 2,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
-- 實際 .xlsx 檔案存於 Supabase Storage bucket: excel-templates（private）
-- 存放路徑：{id}.xlsx
```

**關鍵約束：**
- `gauges.name` 有 UNIQUE 限制，新增前須檢查重複（HTTP 409）
- `checklist_rows.checklist_id` 刪除時 CASCADE
- `checklist_rows.gauge_id` 刪除量具時設為 NULL
- `excel_templates.name` 有 UNIQUE 限制，重複時回傳 409

---

## 請求流程

```
前端 fetch → Express Router → supabase.from(...) → Supabase PostgreSQL
```

目前無 JWT 驗證（單機內網使用），若未來需要可加入 Supabase Auth middleware。

---

## 查詢策略

### GET /api/checklists/:id — PostgREST Embedded Join

```ts
supabase
  .from('checklists')
  .select('*, checklist_rows(*, gauges(name))')
  .eq('id', id)
  .order('sort_order', { referencedTable: 'checklist_rows', ascending: true })
  .single()
```

`gauges(name)` 使用 PostgREST embedded join，透過 `checklist_rows.gauge_id → gauges.id` FK 在單一查詢中取得量具名稱。前端可直接讀取 `row.gauges?.name`，不需額外呼叫 `/api/gauges`。
