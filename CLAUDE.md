# CLAUDE.md

## 專案概述

**speak-excel-api** — CNC 工廠機台自主檢查表 API Server  
Express + TypeScript + Supabase PostgreSQL

前端專案位於 `../frontend`（Vue 3 + Vite）

## 常用指令

```bash
npm install       # 安裝相依套件
npm run dev       # 啟動開發伺服器（tsx watch，支援熱重載）
npm run build     # TypeScript 編譯至 dist/
npm run start     # 執行編譯後的正式版本
npm run typecheck # 只做型別檢查，不產出檔案
```

## 關鍵規則

- 環境變數必須在 `.env` 設定（參考 `.env.example`），`.env` 不納入版控
- Supabase 使用 **Service Role Key**（非 anon key），僅限後端使用
- 所有路由集中在 `src/routes/`，進入點 `src/index.ts` 只負責掛載
- 型別定義集中在 `src/types/index.ts`，欄位名稱使用 `snake_case`（對應資料庫）
- 刪除量具時 `gauge_id` 設為 NULL（不影響已存在的檢查表），由 DB constraint 保證

## API 端點

| Method | 路徑 | 說明 |
|--------|------|------|
| GET | `/health` | 健康檢查 |
| GET | `/api/gauges` | 取得所有量具 |
| POST | `/api/gauges` | 新增量具 |
| DELETE | `/api/gauges/:id` | 刪除量具 |
| GET | `/api/checklists` | 取得所有檢查表（不含 rows） |
| GET | `/api/checklists/:id` | 取得單一檢查表（含 rows） |
| POST | `/api/checklists` | 新增檢查表（含 rows） |
| PUT | `/api/checklists/:id` | 更新檢查表（rows 全部替換） |
| DELETE | `/api/checklists/:id` | 刪除檢查表 |

## 詳細文件

- `./docs/ARCHITECTURE.md` — 架構、目錄結構、DB Schema
- `./docs/DEVELOPMENT.md` — 開發規範、環境設定
