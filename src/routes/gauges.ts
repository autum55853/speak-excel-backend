import { Router } from 'express'
import { supabase } from '../config/supabase.js'

export const gaugesRouter = Router()

// GET /api/gauges
gaugesRouter.get('/', async (_req, res) => {
  const { data, error } = await supabase
    .from('gauges')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST /api/gauges
gaugesRouter.post('/', async (req, res) => {
  const { name } = req.body as { name: string }

  if (!name?.trim()) {
    return res.status(400).json({ error: '量具名稱不能為空' })
  }

  const { data, error } = await supabase
    .from('gauges')
    .insert({ name: name.trim() })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: '量具名稱已存在' })
    return res.status(500).json({ error: error.message })
  }
  res.status(201).json(data)
})

// DELETE /api/gauges/:id
gaugesRouter.delete('/:id', async (req, res) => {
  const { id } = req.params

  const { error } = await supabase.from('gauges').delete().eq('id', id)

  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
})
