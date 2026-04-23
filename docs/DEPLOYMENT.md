# 部署指南（後端）

## 架構總覽

```
GitHub (autum55853/speak-excel-backend)
  │
  ├─ GitHub Actions CI (ci.yml)
  │    push / PR → 型別檢查 + 單元測試
  │
  └─ Render Web Service（auto-deploy on push to main）
       URL: https://speak-excel-backend.onrender.com
       ↓ SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
  Supabase PostgreSQL（已在雲端）
```

---

## Render 首次部署（一次性手動設定）

### 步驟 1：建立 Render Web Service

1. 前往 [render.com](https://render.com) → 登入 → **New +** → **Web Service**
2. 選擇 **Connect a repository** → 連接 GitHub 帳號
3. 選擇 `autum55853/speak-excel-backend`

### 步驟 2：填入服務設定

| 欄位 | 值 |
|------|-----|
| Name | `speak-excel-backend` |
| Region | Singapore（距台灣最近） |
| Branch | `main` |
| Runtime | `Node` |
| Build Command | `npm install && npm run build` |
| Start Command | `npm run start` |
| Instance Type | Free（有冷啟動）或 Starter $7/月（無冷啟動） |

### 步驟 3：設定環境變數（敏感值在 Render 儀表板手動填入）

在 **Environment** 分頁新增：

| 變數名稱 | 說明 | 從哪裡取得 |
|----------|------|-----------|
| `SUPABASE_URL` | Supabase 專案 URL | Supabase 儀表板 → Project Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key | Supabase 儀表板 → Project Settings → API → service_role |
| `FRONTEND_URL` | 前端部署 URL（CORS 白名單） | `https://autum55853.github.io` |

> `PORT` 由 Render 自動注入，無需設定。

### 步驟 4：部署

按下 **Create Web Service** → Render 開始首次 build + 部署。

部署完成後記下服務 URL（格式：`https://speak-excel-backend.onrender.com`），後續前端部署需要用到。

---

## GitHub Actions CI

每次 push 到 `main` 分支或開 Pull Request 時，自動執行：

1. `npm run typecheck` — TypeScript 型別檢查
2. `npm test` — Vitest 單元測試

設定檔位於 `.github/workflows/ci.yml`。

### CI 結果查看

前往 GitHub → 點擊 commit 旁的 ✓ 或 ✗ 圖示，或進入 **Actions** 分頁查看詳細 log。

---

## Render 後續部署（自動）

每次 push 到 `main` 分支，Render 會**自動偵測並重新部署**，無需手動操作。

若需手動觸發部署：Render 儀表板 → 選擇服務 → **Manual Deploy** → Deploy latest commit

---

## 環境變數（.env.example 參考）

```env
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
FRONTEND_URL=http://localhost:5173
```

正式環境的 `FRONTEND_URL` 需改為 `https://autum55853.github.io`。

---

## 已知限制

| 項目 | 說明 |
|------|------|
| 冷啟動（Free 方案） | 閒置 15 分鐘後休眠，首次請求約需 50 秒喚醒 |
| 升級方案 | Starter $7/月，無冷啟動 |
| Supabase 免費方案 | 閒置 7 天後暫停，需登入儀表板手動恢復 |

---

## 常見問題

**Q：部署後 API 回傳 500，log 顯示「Missing environment variable」**  
A：確認 Render 儀表板 Environment 分頁已填入 `SUPABASE_URL` 和 `SUPABASE_SERVICE_ROLE_KEY`。

**Q：前端呼叫 API 出現 CORS 錯誤**  
A：確認 `FRONTEND_URL` 環境變數設為前端部署的 origin（`https://autum55853.github.io`，不含路徑）。

**Q：CI 測試失敗，顯示「SUPABASE_URL is required」**  
A：`ci.yml` 的 test step 已注入假環境變數（`placeholder`），測試使用 mock 不需要真實連線，此錯誤不應出現。若出現請確認 `ci.yml` 的 env 區塊正確。
