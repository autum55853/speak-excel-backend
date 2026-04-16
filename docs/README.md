# speak-excel-api

CNC 工廠機台自主檢查表 API Server — Express + TypeScript + Supabase PostgreSQL

前端專案位於 `../frontend`（Vue 3 + Vite），透過此 API 進行資料持久化。

---

## 技術棧

| 類別 | 技術 |
|------|------|
| 語言 | TypeScript 5.x |
| 框架 | Express 4.x |
| 資料庫 | Supabase PostgreSQL |
| DB Client | @supabase/supabase-js（Service Role Key） |
| 執行環境 | Node.js（ESM modules） |
| 開發工具 | tsx（熱重載）、tsc（編譯） |

---

## 快速開始

```bash
# 1. 安裝相依套件
npm install

# 2. 設定環境變數
cp .env.example .env
# 編輯 .env，填入 SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY

# 3. 啟動開發伺服器（http://localhost:3000）
npm run dev

# 4. 確認伺服器正常
curl http://localhost:3000/health
# → {"status":"ok"}
```

---

## 常用指令

| 指令 | 說明 |
|------|------|
| `npm run dev` | 啟動開發伺服器（tsx watch，支援熱重載） |
| `npm run build` | TypeScript 編譯至 dist/ |
| `npm run start` | 執行編譯後的正式版本 |
| `npm run typecheck` | 只做型別檢查，不產出檔案 |

---

## 文件索引

| 文件 | 說明 |
|------|------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 架構、目錄結構、DB Schema、請求流程 |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | 開發規範、命名規則、環境設定、錯誤處理 |
| [FEATURES.md](./FEATURES.md) | 功能清單與完成狀態（含功能行為描述） |
| [TESTING.md](./TESTING.md) | 測試規範與指南 |
| [CHANGELOG.md](./CHANGELOG.md) | 更新日誌 |
| [plans/](./plans/) | 進行中的開發計劃 |
| [plans/archive/](./plans/archive/) | 已完成的開發計劃 |
