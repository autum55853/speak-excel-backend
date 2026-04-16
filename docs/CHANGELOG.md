# CHANGELOG.md

所有重要變更依時間倒序記錄於此。格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.0.0/)。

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
