# FEATURES.md

功能清單與完成狀態。每個功能區塊含行為描述，記錄查詢參數、業務邏輯與錯誤情境。

---

## 功能完成狀態

| 功能 | 狀態 | 說明 |
|------|------|------|
| 量具管理 | 完成 | 查詢、新增、刪除 |
| 檢查表管理 | 完成 | 查詢（列表/單筆）、新增、更新、刪除 |
| 健康檢查 | 完成 | `/health` 端點 |

---

## 量具管理（Gauges）

量具是檢查表明細列（`checklist_rows`）的參照資料，用來標記該列使用的量測工具。

### GET /api/gauges

查詢所有量具，依 `created_at` 升冪排序（建立時間越早排越前）。

**回應範例：**
```json
[
  { "id": "uuid", "name": "游標卡尺", "created_at": "2026-04-16T00:00:00Z" },
  { "id": "uuid", "name": "千分表", "created_at": "2026-04-16T01:00:00Z" }
]
```

### POST /api/gauges

新增量具。量具名稱在資料庫層有 `UNIQUE` 約束，重複時回傳 409。

**Request Body：**
```json
{ "name": "游標卡尺" }
```

| 欄位 | 必填 | 說明 |
|------|------|------|
| `name` | 是 | 量具名稱，不可為空白字串，會自動 trim |

**錯誤情境：**
| 情境 | HTTP Status | 錯誤訊息 |
|------|-------------|---------|
| name 為空或空白 | 400 | `量具名稱不能為空` |
| name 已存在（DB UNIQUE 衝突，code `23505`） | 409 | `量具名稱已存在` |

### DELETE /api/gauges/:id

刪除量具。**重要**：刪除後，所有參照此量具的 `checklist_rows.gauge_id` 會由 DB constraint 自動設為 `NULL`（`ON DELETE SET NULL`），不會刪除檢查表的明細列，也不影響其他欄位。

---

## 檢查表管理（Checklists）

檢查表為主體（`checklists`），每筆檢查表包含多個明細列（`checklist_rows`）。

### GET /api/checklists

查詢所有檢查表，**不含** `checklist_rows`，依 `updated_at` 降冪排序（最近更新的排前面）。

**回應範例：**
```json
[
  {
    "id": "uuid",
    "name": "2026-04-16 台中廠 #3 機台",
    "created_at": "2026-04-16T00:00:00Z",
    "updated_at": "2026-04-16T10:00:00Z"
  }
]
```

### GET /api/checklists/:id

查詢單一檢查表，**含** `checklist_rows`，明細列依 `sort_order` 升冪排序。

**回應範例：**
```json
{
  "id": "uuid",
  "name": "2026-04-16 台中廠 #3 機台",
  "created_at": "...",
  "updated_at": "...",
  "checklist_rows": [
    {
      "id": "uuid",
      "checklist_id": "uuid",
      "sort_order": 1,
      "position": "主軸",
      "gauge_id": "uuid 或 null",
      "inspection_item": "檢查主軸跳動量",
      "remark": null
    }
  ]
}
```

**錯誤情境：**
| 情境 | HTTP Status |
|------|-------------|
| id 不存在（Supabase PGRST116） | 404 `檢查表不存在` |

### POST /api/checklists

新增檢查表，同時批次新增明細列。使用兩次 Supabase insert：先建立 `checklists`，取得新 `id` 後再插入 `checklist_rows`（含 `checklist_id`）。

**Request Body：**
```json
{
  "name": "2026-04-16 台中廠 #3 機台",
  "rows": [
    {
      "sort_order": 1,
      "position": "主軸",
      "gauge_id": "uuid（選填）",
      "inspection_item": "檢查主軸跳動量",
      "remark": "備注（選填）"
    }
  ]
}
```

| 欄位 | 必填 | 說明 |
|------|------|------|
| `name` | 是 | 檢查表名稱，不可為空白字串 |
| `rows` | 否 | 明細列陣列，可為空陣列或省略 |
| `rows[].sort_order` | 是 | 排序編號 |
| `rows[].position` | 否 | 部位名稱 |
| `rows[].gauge_id` | 否 | 量具 UUID（須為已存在的 gauge id） |
| `rows[].inspection_item` | 否 | 檢查項目文字 |
| `rows[].remark` | 否 | 備注 |

**回應：** 201 + 新建立的 `checklists` 物件（不含 rows）

### PUT /api/checklists/:id

更新檢查表名稱及明細列。**明細列採全量替換策略**：先刪除該 `checklist_id` 的所有舊 rows，再批次插入新 rows。`updated_at` 會手動更新為當前時間。

> 業務邏輯重點：不做 diff merge，直接刪除重建。前端每次 PUT 需傳入完整的 rows 陣列。

**Request Body：** 同 POST，但 `name` 必填。

**回應：** 204 No Content

### DELETE /api/checklists/:id

刪除檢查表。由於 `checklist_rows.checklist_id` 有 `ON DELETE CASCADE` 約束，刪除 `checklists` 時，所有對應的 `checklist_rows` 會自動一併刪除，無需程式碼額外處理。

**回應：** 204 No Content

---

## 健康檢查

### GET /health

確認伺服器是否正常運作。不驗證資料庫連線，僅確認 Express process 存活。

**回應：** `{"status":"ok"}`
