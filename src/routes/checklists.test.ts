import { describe, it, expect, beforeEach, vi } from 'vitest'
import request from 'supertest'

const { mockFrom } = vi.hoisted(() => ({ mockFrom: vi.fn() }))
vi.mock('../config/supabase.js', () => ({
  supabase: { from: mockFrom },
}))

import { app } from '../app.js'

function mockChain(result: { data?: unknown; error?: unknown }) {
  const chain: Record<string, unknown> = {}
  for (const method of ['select', 'insert', 'update', 'delete', 'eq', 'order', 'single']) {
    chain[method] = vi.fn(() => chain)
  }
  chain.then = (resolve: (value: unknown) => void) => resolve(result)
  return chain
}

beforeEach(() => {
  mockFrom.mockReset()
})

describe('GET /api/checklists', () => {
  it('回傳所有檢查表', async () => {
    const checklists = [
      { id: 'uuid-1', name: '檢查表A', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' },
    ]
    mockFrom.mockReturnValue(mockChain({ data: checklists, error: null }))

    const res = await request(app).get('/api/checklists')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(checklists)
    expect(mockFrom).toHaveBeenCalledWith('checklists')
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'DB error' } }),
    )

    const res = await request(app).get('/api/checklists')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})

describe('GET /api/checklists/:id', () => {
  it('回傳單一檢查表含 rows', async () => {
    const checklist = {
      id: 'uuid-1',
      name: '檢查表A',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      checklist_rows: [
        { id: 'row-1', checklist_id: 'uuid-1', sort_order: 1, position: 'A', gauge_id: null, inspection_item: '項目1', remark: null },
      ],
    }
    mockFrom.mockReturnValue(mockChain({ data: checklist, error: null }))

    const res = await request(app).get('/api/checklists/uuid-1')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(checklist)
  })

  it('找不到時回傳 404', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { code: 'PGRST116', message: 'not found' } }),
    )

    const res = await request(app).get('/api/checklists/nonexistent')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: '檢查表不存在' })
  })

  it('其他錯誤回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { code: 'OTHER', message: 'unexpected' } }),
    )

    const res = await request(app).get('/api/checklists/uuid-1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'unexpected' })
  })
})

describe('POST /api/checklists', () => {
  it('成功新增檢查表回傳 201', async () => {
    const checklist = { id: 'uuid-1', name: '新檢查表', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' }
    mockFrom.mockReturnValue(mockChain({ data: checklist, error: null }))

    const res = await request(app)
      .post('/api/checklists')
      .send({ name: '新檢查表' })

    expect(res.status).toBe(201)
    expect(res.body).toEqual(checklist)
  })

  it('含 rows 時成功新增回傳 201', async () => {
    const checklist = { id: 'uuid-1', name: '新檢查表', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' }
    mockFrom
      .mockReturnValueOnce(mockChain({ data: checklist, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: null }))

    const res = await request(app)
      .post('/api/checklists')
      .send({ name: '新檢查表', rows: [{ sort_order: 1, position: 'A', inspection_item: '項目1' }] })

    expect(res.status).toBe(201)
    expect(res.body).toEqual(checklist)
    expect(mockFrom).toHaveBeenCalledWith('checklist_rows')
  })

  it('名稱為空回傳 400', async () => {
    const res = await request(app)
      .post('/api/checklists')
      .send({ name: '' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '文件名稱不能為空' })
  })

  it('未提供 name 時回傳 400', async () => {
    const res = await request(app)
      .post('/api/checklists')
      .send({})

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '文件名稱不能為空' })
  })

  it('建立檢查表失敗回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'insert failed' } }),
    )

    const res = await request(app)
      .post('/api/checklists')
      .send({ name: '新檢查表' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'insert failed' })
  })

  it('rows 插入失敗回傳 500', async () => {
    const checklist = { id: 'uuid-1', name: '新檢查表' }
    mockFrom
      .mockReturnValueOnce(mockChain({ data: checklist, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: { message: 'rows insert failed' } }))

    const res = await request(app)
      .post('/api/checklists')
      .send({ name: '新檢查表', rows: [{ sort_order: 1 }] })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'rows insert failed' })
  })
})

describe('PUT /api/checklists/:id', () => {
  it('含 rows 時成功更新回傳 204', async () => {
    mockFrom
      .mockReturnValueOnce(mockChain({ data: null, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: null }))

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新名稱', rows: [{ sort_order: 1 }] })

    expect(res.status).toBe(204)
  })

  it('無 rows 時成功更新回傳 204', async () => {
    mockFrom
      .mockReturnValueOnce(mockChain({ data: null, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: null }))

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新名稱' })

    expect(res.status).toBe(204)
  })

  it('名稱為空回傳 400', async () => {
    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '' })

    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '文件名稱不能為空' })
  })

  it('更新失敗回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'update failed' } }),
    )

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新名稱' })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'update failed' })
  })

  it('rows 插入失敗回傳 500', async () => {
    mockFrom
      .mockReturnValueOnce(mockChain({ data: null, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: null }))
      .mockReturnValueOnce(mockChain({ data: null, error: { message: 'rows failed' } }))

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新名稱', rows: [{ sort_order: 1 }] })

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'rows failed' })
  })
})

describe('DELETE /api/checklists/:id', () => {
  it('成功刪除回傳 204', async () => {
    mockFrom.mockReturnValue(mockChain({ data: null, error: null }))

    const res = await request(app).delete('/api/checklists/uuid-1')

    expect(res.status).toBe(204)
  })

  it('Supabase 錯誤回傳 500', async () => {
    mockFrom.mockReturnValue(
      mockChain({ data: null, error: { message: 'delete failed' } }),
    )

    const res = await request(app).delete('/api/checklists/uuid-1')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'delete failed' })
  })
})
