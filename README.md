# speak-excel-api

CNC 工廠機台自主檢查表 API Server

Express + TypeScript + Supabase PostgreSQL

---

## 技術棧

| 類別 | 套件 |
|------|------|
| 框架 | Express 4 |
| 語言 | TypeScript 5 |
| 資料庫 | Supabase PostgreSQL |
| 執行環境 | Node.js（ESM） |
| 開發工具 | tsx watch |

---

## 快速開始

### 1. 安裝相依套件

```bash
npm install
```

### 2. 設定環境變數

```bash
cp .env.example .env
```

開啟 `.env` 填入 Supabase 資訊（從 Supabase Dashboard → Project Settings → API 取得）：

```
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
FRONTEND_URL=http://localhost:5173
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

伺服器預設執行於 `http://localhost:3000`

---

## 指令

| 指令 | 說明 |
|------|------|
| `npm run dev` | 啟動開發伺服器（tsx watch，支援熱重載） |
| `npm run build` | TypeScript 編譯至 `dist/` |
| `npm run start` | 執行編譯後的正式版本 |
| `npm run typecheck` | 只做型別檢查，不產出檔案 |

---

## API 端點

### 健康檢查

| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/health` | 回傳 `{ "status": "ok" }` |

### 量具（Gauges）

| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/api/gauges` | 取得所有量具（依建立時間升序） |
| POST | `/api/gauges` | 新增量具 |
| DELETE | `/api/gauges/:id` | 刪除量具（關聯的 `gauge_id` 自動設為 NULL） |

**POST `/api/gauges` 請求格式：**
```json
{ "name": "分厘卡" }
```

### 檢查表（Checklists）

| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/api/checklists` | 取得所有檢查表（不含明細列，依更新時間降序） |
| GET | `/api/checklists/:id` | 取得單一檢查表（含明細列，依 `sort_order` 升序） |
| POST | `/api/checklists` | 新增檢查表（含明細列） |
| PUT | `/api/checklists/:id` | 更新檢查表（明細列全部替換） |
| DELETE | `/api/checklists/:id` | 刪除檢查表（明細列 CASCADE 刪除） |

**POST / PUT `/api/checklists` 請求格式：**
```json
{
  "name": "月度主軸檢查",
  "rows": [
    {
      "sort_order": 1,
      "position": "主軸",
      "gauge_id": "uuid-of-gauge",
      "inspection_item": "徑向跳動",
      "remark": "≤ 0.005mm"
    }
  ]
}
```

### HTTP 狀態碼

| 狀態碼 | 情境 |
|--------|------|
| 200 | 查詢成功 |
| 201 | 建立成功（回傳新建物件） |
| 204 | 更新 / 刪除成功（無回傳內容） |
| 400 | 必填欄位為空 |
| 404 | 資源不存在 |
| 409 | 唯一性衝突（量具名稱重複） |
| 500 | Supabase 內部錯誤 |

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
├── docs/
│   ├── ARCHITECTURE.md   # 架構、目錄結構、DB Schema
│   └── DEVELOPMENT.md    # 開發規範、命名規則
├── .env.example          # 環境變數範本
├── package.json
└── tsconfig.json
```

---

## 資料庫 Schema

```sql
CREATE TABLE gauges (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE checklists (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(200) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE checklist_rows (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id    UUID REFERENCES checklists(id) ON DELETE CASCADE,
  sort_order      INT NOT NULL,
  position        VARCHAR(100),
  gauge_id        UUID REFERENCES gauges(id) ON DELETE SET NULL,
  inspection_item TEXT,
  remark          TEXT
);
```

---

## 安全性說明

- `SUPABASE_SERVICE_ROLE_KEY` 屬高權限金鑰，**禁止 commit 至版控**，僅限後端使用
- CORS `origin` 從 `FRONTEND_URL` 環境變數讀取，正式環境必須設定為實際前端網域
- 所有資料庫操作使用 Supabase SDK parameterized query，防止 SQL Injection

---

## 相關文件

- [架構說明](./docs/ARCHITECTURE.md)
- [開發規範](./docs/DEVELOPMENT.md)
