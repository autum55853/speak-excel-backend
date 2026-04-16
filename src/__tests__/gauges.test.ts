import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../config/supabase.js', () => ({
  supabase: { from: vi.fn() },
}))

import { app } from '../app.js'
import { supabase } from '../config/supabase.js'

const mockFrom = vi.mocked(supabase.from)

describe('GET /health', () => {
  it('回傳 { status: ok }', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})

describe('GET /api/gauges', () => {
  beforeEach(() => vi.clearAllMocks())

  it('成功回傳量具列表', async () => {
    const data = [{ id: 'uuid-1', name: '游標卡尺', created_at: '2024-01-01T00:00:00Z' }]
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data, error: null }),
      }),
    } as any)

    const res = await request(app).get('/api/gauges')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(data)
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: null, error: { message: 'DB error' } }),
      }),
    } as any)

    const res = await request(app).get('/api/gauges')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})

describe('POST /api/gauges', () => {
  beforeEach(() => vi.clearAllMocks())

  it('名稱為空字串時回傳 400', async () => {
    const res = await request(app).post('/api/gauges').send({ name: '' })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '量具名稱不能為空' })
  })

  it('名稱為空白字元時回傳 400', async () => {
    const res = await request(app).post('/api/gauges').send({ name: '   ' })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '量具名稱不能為空' })
  })

  it('成功新增量具回傳 201', async () => {
    const newGauge = { id: 'uuid-new', name: '分厘卡', created_at: '2024-01-01T00:00:00Z' }
    mockFrom.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: newGauge, error: null }),
        }),
      }),
    } as any)

    const res = await request(app).post('/api/gauges').send({ name: '分厘卡' })
    expect(res.status).toBe(201)
    expect(res.body).toEqual(newGauge)
  })

  it('名稱重複時回傳 409', async () => {
    mockFrom.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { code: '23505', message: 'unique violation' },
          }),
        }),
      }),
    } as any)

    const res = await request(app).post('/api/gauges').send({ name: '游標卡尺' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: '量具名稱已存在' })
  })
})

describe('DELETE /api/gauges/:id', () => {
  beforeEach(() => vi.clearAllMocks())

  it('成功刪除回傳 204', async () => {
    mockFrom.mockReturnValue({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    } as any)

    const res = await request(app).delete('/api/gauges/uuid-1')
    expect(res.status).toBe(204)
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: { message: 'DB error' } }),
      }),
    } as any)

    const res = await request(app).delete('/api/gauges/uuid-1')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})
