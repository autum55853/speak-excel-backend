# TESTING.md

## 目前狀態

目前專案**尚未設定自動化測試框架**。現有驗證方式為手動測試（curl / Postman）。

---

## 手動測試流程

### 啟動伺服器

```bash
npm run dev
# Server running on http://localhost:3000
```

### 健康檢查

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

### 量具 API 測試

```bash
# 新增量具
curl -X POST http://localhost:3000/api/gauges \
  -H "Content-Type: application/json" \
  -d '{"name":"游標卡尺"}'
# → 201 {"id":"...","name":"游標卡尺","created_at":"..."}

# 重複名稱（應回傳 409）
curl -X POST http://localhost:3000/api/gauges \
  -H "Content-Type: application/json" \
  -d '{"name":"游標卡尺"}'
# → 409 {"error":"量具名稱已存在"}

# 查詢所有量具
curl http://localhost:3000/api/gauges
# → 200 [...]

# 刪除量具
curl -X DELETE http://localhost:3000/api/gauges/{id}
# → 204

# 確認刪除後關聯的 checklist_rows.gauge_id 設為 NULL（非 CASCADE 刪除）
```

### 檢查表 API 測試

```bash
# 新增檢查表（含明細列）
curl -X POST http://localhost:3000/api/checklists \
  -H "Content-Type: application/json" \
  -d '{
    "name": "測試檢查表",
    "rows": [
      {"sort_order": 1, "position": "主軸", "inspection_item": "跳動量檢查"}
    ]
  }'
# → 201 {"id":"...","name":"測試檢查表",...}

# 查詢列表（不含 rows）
curl http://localhost:3000/api/checklists
# → 200 [{id, name, created_at, updated_at}, ...]

# 查詢單筆（含 rows，依 sort_order 排序）
curl http://localhost:3000/api/checklists/{id}
# → 200 {id, name, ..., checklist_rows: [...]}

# 查詢不存在的 id（應回傳 404）
curl http://localhost:3000/api/checklists/00000000-0000-0000-0000-000000000000
# → 404 {"error":"檢查表不存在"}

# 更新（rows 全量替換）
curl -X PUT http://localhost:3000/api/checklists/{id} \
  -H "Content-Type: application/json" \
  -d '{"name":"更新名稱","rows":[]}'
# → 204

# 刪除（cascade 刪除 checklist_rows）
curl -X DELETE http://localhost:3000/api/checklists/{id}
# → 204
```

---

## 新增自動化測試的建議

若未來要加入自動化測試，建議使用以下組合：

| 工具 | 建議 | 說明 |
|------|------|------|
| 測試框架 | Vitest | 與 TypeScript ESM 相容性最佳 |
| HTTP 測試 | supertest | 整合 Express app 測試 |
| 資料庫 | 真實 Supabase 測試專案 | 不建議 mock，避免 mock/prod 行為不一致 |

### 建議測試案例

- `POST /api/gauges`：名稱空白回 400、重複回 409、正常回 201
- `DELETE /api/gauges/:id`：確認 `checklist_rows.gauge_id` 設為 NULL
- `GET /api/checklists/:id`：id 不存在回 404
- `PUT /api/checklists/:id`：rows 全量替換（舊 rows 被刪除）
- `DELETE /api/checklists/:id`：確認 cascade 刪除 checklist_rows
