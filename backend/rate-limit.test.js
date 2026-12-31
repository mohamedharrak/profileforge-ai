import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './server.js'

const valid = { profileText: 'a'.repeat(30), jobDescription: 'b'.repeat(30) }
test('analysis is rate-limited per network peer without trusting forwarded IPs', async () => {
  let time = 0
  let calls = 0
  const app = createApp(async () => { calls++; return { headline: 'ok', about: 'ok', skillGaps: [], suggestions: [] } }, process.env, fetch, {
    analysisLimit: { windowMs: 60_000, max: 2, now: () => time },
  })
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/analyze`
    const send = (headers = {}) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(valid) })
    assert.equal((await send({ 'x-forwarded-for': '1.1.1.1' })).status, 200)
    assert.equal((await send({ 'x-forwarded-for': '2.2.2.2' })).status, 200)
    const rejected = await send({ 'x-forwarded-for': '3.3.3.3' })
    assert.equal(rejected.status, 429)
    assert.equal(rejected.headers.get('retry-after'), '60')
    assert.equal(calls, 2)
    time = 60_000
    assert.equal((await send()).status, 200)
    assert.equal(calls, 3)
  } finally { server.close() }
})

test('peer map stays bounded and accepts a new peer after expiry', async () => {
  const { createRateLimiter } = await import('./rate-limit.js')
  let time = 0
  const limit = createRateLimiter({ maxPeers: 1, max: 2, windowMs: 100, now: () => time })
  function send(ip) {
    const response = { code: 200, headers: {}, set(k, v) { this.headers[k] = v }, status(code) { this.code = code; return this }, json() {} }
    limit({ ip, socket: {} }, response, () => {})
    return response
  }
  assert.equal(send('first').code, 200)
  assert.equal(send('second').code, 503)
  assert.equal(send('first').code, 200)
  assert.equal(send('first').code, 429)
  time = 100
  assert.equal(send('second').code, 200)
})
