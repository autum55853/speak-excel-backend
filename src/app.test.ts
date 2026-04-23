import { describe, it, expect, vi } from 'vitest'
import request from 'supertest'

vi.mock('./config/supabase.js', () => ({
  supabase: { from: vi.fn() },
}))

import { app } from './app.js'

describe('GET /health', () => {
  it('回傳 200 和 { status: "ok" }', async () => {
    const res = await request(app).get('/health')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })
})
