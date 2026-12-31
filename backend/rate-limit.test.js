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
