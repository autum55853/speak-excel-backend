# CHANGELOG.md

所有重要變更依時間倒序記錄於此。格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.0.0/)。

---

## [1.1.1] — 2026-04-26

### Changed
- `POST /api/templates` 檔案上傳限制由 10 MB 調降為 5 MB（.xlsx 模板實務用量遠低於此）
- fileFilter 安全強化：由 `||`（MIME type 或副檔名其一符合即通過）改為 `&&`（MIME type 與 `.xlsx` 副檔名須同時符合），防止改名繞過驗證

---

## [1.1.0] — 2026-04-24

### Added
- 安裝 `multer` v2.1.1 + `@types/multer`：memory storage，10 MB 上限，`.xlsx` fileFilter
- 新增 `src/routes/templates.ts`：模板管理 CRUD
  - `GET /api/templates`：查詢所有模板元資料（不含二進位）
  - `POST /api/templates`：multipart 上傳（`name`, `data_start_row`, `file`）；先 INSERT DB 取得 UUID → 上傳 Storage `{id}.xlsx` → Storage 失敗時 rollback DB
  - `GET /api/templates/:id/file`：從 Supabase Storage 下載 .xlsx，以 Buffer 回傳
  - `DELETE /api/templates/:id`：先刪 Storage（忽略 404），再刪資料表
- `src/app.ts`：掛載 `templatesRouter` 至 `/api/templates`
- **Supabase 手動建立項目**（需在控制台操作）：
  - `excel_templates` 資料表（`id` UUID PK, `name` varchar(100) unique, `filename`, `data_start_row` int, `created_at`）
  - `excel-templates` Storage private bucket

---

## [1.0.0] — 2026-04-16

### Added
- 初始化 Express + TypeScript 專案架構
- Supabase client 單例（`src/config/supabase.ts`，Service Role Key）
- `GET /health` 健康檢查端點
- 量具管理 API：`GET /api/gauges`、`POST /api/gauges`、`DELETE /api/gauges/:id`
- 檢查表管理 API：完整 CRUD（含明細列 `checklist_rows` 批次操作）
- TypeScript 型別定義：`Gauge`、`ChecklistRow`、`Checklist`
- CORS 設定（允許前端 `FRONTEND_URL` 跨域請求）
- 環境變數範本 `.env.example`
