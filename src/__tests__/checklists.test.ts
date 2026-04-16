import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../config/supabase.js', () => ({
  supabase: { from: vi.fn() },
}))

import { app } from '../app.js'
import { supabase } from '../config/supabase.js'

const mockFrom = vi.mocked(supabase.from)

describe('GET /api/checklists', () => {
  beforeEach(() => vi.clearAllMocks())

  it('成功回傳檢查表列表（不含 rows）', async () => {
    const data = [
      { id: 'uuid-1', name: '日檢表', created_at: '2024-01-01T00:00:00Z', updated_at: '2024-01-02T00:00:00Z' },
    ]
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data, error: null }),
      }),
    } as any)

    const res = await request(app).get('/api/checklists')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(data)
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: null, error: { message: 'DB error' } }),
      }),
    } as any)

    const res = await request(app).get('/api/checklists')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})

describe('GET /api/checklists/:id', () => {
  beforeEach(() => vi.clearAllMocks())

  it('成功回傳含 rows 的檢查表', async () => {
    const data = {
      id: 'uuid-1',
      name: '日檢表',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-02T00:00:00Z',
      checklist_rows: [{ id: 'row-1', sort_order: 1, position: 'A', gauge_id: null, inspection_item: '目視', remark: null }],
    }
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data, error: null }),
          }),
        }),
      }),
    } as any)

    const res = await request(app).get('/api/checklists/uuid-1')
    expect(res.status).toBe(200)
    expect(res.body).toEqual(data)
  })

  it('檢查表不存在時回傳 404', async () => {
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
          }),
        }),
      }),
    } as any)

    const res = await request(app).get('/api/checklists/nonexistent')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: '檢查表不存在' })
  })

  it('其他 Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { code: '500', message: 'DB error' } }),
          }),
        }),
      }),
    } as any)

    const res = await request(app).get('/api/checklists/uuid-1')
    expect(res.status).toBe(500)
  })
})

describe('POST /api/checklists', () => {
  beforeEach(() => vi.clearAllMocks())

  it('名稱為空時回傳 400', async () => {
    const res = await request(app).post('/api/checklists').send({ name: '', rows: [] })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '文件名稱不能為空' })
  })

  it('成功建立（無 rows）回傳 201', async () => {
    const newChecklist = { id: 'uuid-new', name: '月檢表', created_at: '2024-01-01T00:00:00Z', updated_at: '2024-01-01T00:00:00Z' }
    mockFrom.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: newChecklist, error: null }),
        }),
      }),
    } as any)

    const res = await request(app).post('/api/checklists').send({ name: '月檢表', rows: [] })
    expect(res.status).toBe(201)
    expect(res.body).toEqual(newChecklist)
  })

  it('成功建立（含 rows）回傳 201', async () => {
    const newChecklist = { id: 'uuid-new', name: '週檢表', created_at: '2024-01-01T00:00:00Z', updated_at: '2024-01-01T00:00:00Z' }
    mockFrom
      .mockReturnValueOnce({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: newChecklist, error: null }),
          }),
        }),
      } as any)
      .mockReturnValueOnce({
        insert: vi.fn().mockResolvedValue({ error: null }),
      } as any)

    const rows = [{ sort_order: 1, inspection_item: '目視' }]
    const res = await request(app).post('/api/checklists').send({ name: '週檢表', rows })
    expect(res.status).toBe(201)
    expect(res.body).toEqual(newChecklist)
  })
})

describe('PUT /api/checklists/:id', () => {
  beforeEach(() => vi.clearAllMocks())

  it('名稱為空時回傳 400', async () => {
    const res = await request(app).put('/api/checklists/uuid-1').send({ name: '  ', rows: [] })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: '文件名稱不能為空' })
  })

  it('成功更新回傳 204', async () => {
    mockFrom
      .mockReturnValueOnce({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      } as any)
      .mockReturnValueOnce({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      } as any)

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新後的檢查表', rows: [] })
    expect(res.status).toBe(204)
  })

  it('更新失敗時回傳 500', async () => {
    mockFrom.mockReturnValueOnce({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: { message: 'DB error' } }),
      }),
    } as any)

    const res = await request(app)
      .put('/api/checklists/uuid-1')
      .send({ name: '更新後的檢查表', rows: [] })
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})

describe('DELETE /api/checklists/:id', () => {
  beforeEach(() => vi.clearAllMocks())

  it('成功刪除回傳 204', async () => {
    mockFrom.mockReturnValue({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    } as any)

    const res = await request(app).delete('/api/checklists/uuid-1')
    expect(res.status).toBe(204)
  })

  it('Supabase 錯誤時回傳 500', async () => {
    mockFrom.mockReturnValue({
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: { message: 'DB error' } }),
      }),
    } as any)

    const res = await request(app).delete('/api/checklists/uuid-1')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'DB error' })
  })
})
