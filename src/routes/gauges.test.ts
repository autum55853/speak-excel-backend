import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }))
vi.mock('../config/supabase.js', () => ({
  supabase: { from: mockFrom },
}))

import { app } from '../app.js'

function mockChain(result: { data?: unknown; error?: unknown }) {
  const chain: Record<string, unknown> = {}
  for (const method of ['select', 'insert', 'delete', 'eq', 'order', 'single']) {
    chain[method] = vi.fn(() => chain)
  }
  chain.then = (resolve: (value: unknown) => void) => resolve(result)
  return chain
}

beforeEach(() => {
  mockFrom.mockReset()
})

describe('GET /api/gauges', () => {
  it('回傳所有量具', async () => {
    const gauges = [
      { id: 'uuid-1', name: '卡尺', created_at: '2026-01-01T00:00:00Z' },
    ]
    mockFrom.mockReturnValue(mockChain({ data: gauges, error: null }))

    const res = await request(app).get('/api/gauges')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(gauges)
    expect(mockFrom).toHaveBeenCalledWith('gauges')
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'DB error' } }),
    )

    const res = await request(app).get('/api/gauges')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})

describe('POST /api/gauges', () => {
  it('成功新增量具回傳 201', async () => {
    const gauge = { id: 'uuid-1', name: '卡尺', created_at: '2026-01-01T00:00:00Z' }
    mockFrom.mockReturnValue(mockChain({ data: gauge, error: null }))

    const res = await request(app)
      .post('/api/gauges')
      .send({ name: '卡尺' })

    expect(res.status).toBe(201)
    expect(res.body).toEqual(gauge)
  })

  it('名稱為空時回傳 400', async () => {
    const res = await request(app)
      .post('/api/gauges')
      .send({ name: '' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '量具名稱不能為空' })
  })

  it('名稱僅含空白時回傳 400', async () => {
    const res = await request(app)
      .post('/api/gauges')
      .send({ name: '   ' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '量具名稱不能為空' })
  })

  it('未提供 name 時回傳 400', async () => {
    const res = await request(app)
      .post('/api/gauges')
      .send({})

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '量具名稱不能為空' })
  })

  it('名稱重複時回傳 409', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { code: '23505', message: 'duplicate' } }),
    )

    const res = await request(app)
      .post('/api/gauges')
      .send({ name: '卡尺' })

    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: '量具名稱已存在' })
  })

  it('其他 Supabase 錯誤回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { code: 'OTHER', message: 'unexpected' } }),
    )

    const res = await request(app)
      .post('/api/gauges')
      .send({ name: '新量具' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'unexpected' })
  })
})

describe('DELETE /api/gauges/:id', () => {
  it('成功刪除回傳 204', async () => {
    mockFrom.mockReturnValue(mockChain({ data: null, error: null }))

    const res = await request(app).delete('/api/gauges/uuid-1')

    expect(res.status).toBe(204)
  })

  it('Supabase 錯誤回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'delete failed' } }),
    )

    const res = await request(app).delete('/api/gauges/uuid-1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'delete failed' })
  })
})
