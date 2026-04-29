import { Router } from 'express'
// import multer from 'multer'
import { supabase } from '../config/supabase.js'

export const templatesRouter = Router()

// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
//   fileFilter: (_req, file, cb) => {
//     const validMime =
//       file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
//     const validExt = file.originalname.toLowerCase().endsWith('.xlsx')
//     if (validMime && validExt) {
//       cb(null, true)
//     } else {
//       cb(new Error('僅接受 .xlsx 格式的模板檔案'))
//     }
//   },
// })

// GET /api/templates
templatesRouter.get('/', async (_req, res) => {
  const { data, error } = await supabase
    .from('excel_templates')
    .select('id, name, filename, data_start_row, created_at')
    .order('created_at', { ascending: true })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// POST /api/templates  (multipart/form-data: name, dataStartRow, file)
// templatesRouter.post('/', upload.single('file'), async (req, res) => {
//   const name = (req.body as { name?: string }).name?.trim()
//   const dataStartRow = Number((req.body as { data_start_row?: string }).data_start_row)
//   const file = req.file

//   if (!name) return res.status(400).json({ error: '模板名稱不能為空' })
//   if (!file) return res.status(400).json({ error: '請上傳 .xlsx 模板檔案' })
//   if (!Number.isInteger(dataStartRow) || dataStartRow < 1) {
//     return res.status(400).json({ error: '資料起始列必須為正整數' })
//   }

//   // 先插入資料表取得 id，再用 id 當 Storage 路徑
//   const { data: row, error: insertError } = await supabase
//     .from('excel_templates')
//     .insert({ name, filename: file.originalname, data_start_row: dataStartRow })
//     .select()
//     .single()

//   if (insertError) {
//     if (insertError.code === '23505') return res.status(409).json({ error: '模板名稱已存在' })
//     return res.status(500).json({ error: insertError.message })
//   }

//   const storagePath = `${row.id}.xlsx`
//   const { error: uploadError } = await supabase.storage
//     .from('excel-templates')
//     .upload(storagePath, file.buffer, {
//       contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//       upsert: false,
//     })

//   if (uploadError) {
//     // Storage 上傳失敗，回滾資料表
//     await supabase.from('excel_templates').delete().eq('id', row.id)
//     return res.status(500).json({ error: `檔案上傳失敗：${uploadError.message}` })
//   }

//   res.status(201).json(row)
// })

// GET /api/templates/:id/file
templatesRouter.get('/:id/file', async (req, res) => {
  const { id } = req.params

  const { data, error } = await supabase.storage
    .from('excel-templates')
    .download(`${id}.xlsx`)

  if (error) return res.status(404).json({ error: '找不到模板檔案' })

  const buffer = Buffer.from(await data.arrayBuffer())
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
  res.setHeader('Content-Disposition', `attachment; filename="${id}.xlsx"`)
  res.send(buffer)
})

// DELETE /api/templates/:id
// templatesRouter.delete('/:id', async (req, res) => {
//   const { id } = req.params

//   // 先刪 Storage 檔案（忽略找不到的錯誤）
//   await supabase.storage.from('excel-templates').remove([`${id}.xlsx`])

//   const { error } = await supabase.from('excel_templates').delete().eq('id', id)

//   if (error) return res.status(500).json({ error: error.message })
//   res.status(204).send()
// })
