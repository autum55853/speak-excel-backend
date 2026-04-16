---
# 全域規則，無 paths 限制
---

# Git Commit 規則

## Commit Message 格式

```
<type>: <描述>
```

- 使用繁體中文描述（技術術語可保留英文）
- 描述簡潔，不超過 72 字元
- 禁止 `Co-Authored-By` 行

## Type 類型

| Type | 用途 |
|------|------|
| `feat` | 新增功能 |
| `fix` | 修正 bug |
| `refactor` | 重構（不改變行為） |
| `docs` | 文件變更 |
| `chore` | 建置設定、套件更新等雜項 |
| `test` | 新增或修改測試 |
| `style` | 格式調整（不影響邏輯） |

## 範例

```
feat: 新增量具刪除 API
fix: 修正檢查表更新時 updated_at 未更新的問題
docs: 更新 ARCHITECTURE.md 補充 DB schema 說明
chore: 升級 @supabase/supabase-js 至 2.50.0
```

## 禁止 commit 的檔案

- `.env`（含任何環境變數實際值）
- `dist/`（編譯輸出）
- `node_modules/`
- `*.log`
