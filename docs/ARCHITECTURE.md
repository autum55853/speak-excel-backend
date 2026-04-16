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
│   ├── index.ts          # 進入點：建立 Express app、掛載路由
│   ├── config/
│   │   └── supabase.ts   # Supabase client 初始化（單例）
│   ├── routes/
│   │   ├── gauges.ts     # /api/gauges 相關路由
│   │   └── checklists.ts # /api/checklists 相關路由
│   └── types/
│       └── index.ts      # TypeScript 型別定義（對應 DB schema）
├── dist/                 # 編譯輸出（不納入版控）
├── .env                  # 環境變數（不納入版控）
├── .env.example          # 環境變數範本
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
```

**關鍵約束：**
- `gauges.name` 有 UNIQUE 限制，新增前須檢查重複（HTTP 409）
- `checklist_rows.checklist_id` 刪除時 CASCADE
- `checklist_rows.gauge_id` 刪除量具時設為 NULL

---

## 請求流程

```
前端 fetch → Express Router → supabase.from(...) → Supabase PostgreSQL
```

目前無 JWT 驗證（單機內網使用），若未來需要可加入 Supabase Auth middleware。
