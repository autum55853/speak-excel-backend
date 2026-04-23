import { Router } from 'express'
import { supabase } from '../config/supabase.js'

export const checklistsRouter = Router()

// GET /api/checklists
checklistsRouter.get('/', async (_req, res) => {
  const { data, error } = await supabase
    .from('checklists')
    .select('id, name, created_at, updated_at')
    .order('updated_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// GET /api/checklists/:id
checklistsRouter.get('/:id', async (req, res) => {
  const { id } = req.params

  const { data, error } = await supabase
    .from('checklists')
    .select('*, checklist_rows(*, gauges(name))')
    .eq('id', id)
    .order('sort_order', { referencedTable: 'checklist_rows', ascending: true })
    .single()

  if (error) {
    if (error.code === 'PGRST116') return res.status(404).json({ error: '檢查表不存在' })
    return res.status(500).json({ error: error.message })
  }
  res.json(data)
})

// POST /api/checklists
checklistsRouter.post('/', async (req, res) => {
  const { name, rows } = req.body as {
    name: string
    rows: Array<{
      sort_order: number
      position?: string
      gauge_id?: string
      inspection_item?: string
      remark?: string
    }>
  }

  if (!name?.trim()) {
    return res.status(400).json({ error: '文件名稱不能為空' })
  }

  const { data: checklist, error: checklistError } = await supabase
    .from('checklists')
    .insert({ name: name.trim() })
    .select()
    .single()

  if (checklistError) return res.status(500).json({ error: checklistError.message })

  if (rows?.length) {
    const rowsWithId = rows.map((row) => ({ ...row, checklist_id: checklist.id }))
    const { error: rowsError } = await supabase.from('checklist_rows').insert(rowsWithId)
    if (rowsError) return res.status(500).json({ error: rowsError.message })
  }

  res.status(201).json(checklist)
})

// PUT /api/checklists/:id
checklistsRouter.put('/:id', async (req, res) => {
  const { id } = req.params
  const { name, rows } = req.body as {
    name: string
    rows: Array<{
      sort_order: number
      position?: string
      gauge_id?: string
      inspection_item?: string
      remark?: string
    }>
  }

  if (!name?.trim()) {
    return res.status(400).json({ error: '文件名稱不能為空' })
  }

  const { error: updateError } = await supabase
    .from('checklists')
    .update({ name: name.trim(), updated_at: new Date().toISOString() })
    .eq('id', id)

  if (updateError) return res.status(500).json({ error: updateError.message })

  // 刪除舊 rows，重新插入
  await supabase.from('checklist_rows').delete().eq('checklist_id', id)

  if (rows?.length) {
    const rowsWithId = rows.map((row) => ({ ...row, checklist_id: id }))
    const { error: rowsError } = await supabase.from('checklist_rows').insert(rowsWithId)
    if (rowsError) return res.status(500).json({ error: rowsError.message })
  }

  res.status(204).send()
})

// DELETE /api/checklists/:id
checklistsRouter.delete('/:id', async (req, res) => {
  const { id } = req.params

  const { error } = await supabase.from('checklists').delete().eq('id', id)

  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
})
