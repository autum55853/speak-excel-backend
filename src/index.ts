import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { gaugesRouter } from './routes/gauges.js'
import { checklistsRouter } from './routes/checklists.js'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }))
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/gauges', gaugesRouter)
app.use('/api/checklists', checklistsRouter)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
