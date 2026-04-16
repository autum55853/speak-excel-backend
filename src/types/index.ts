export interface Gauge {
  id: string
  name: string
  created_at: string
}

export interface ChecklistRow {
  id: string
  checklist_id: string
  sort_order: number
  position: string | null
  gauge_id: string | null
  inspection_item: string | null
  remark: string | null
}

export interface Checklist {
  id: string
  name: string
  created_at: string
  updated_at: string
  checklist_rows?: ChecklistRow[]
}
