// An in-memory limiter for a single API process. No client-controlled proxy headers are trusted.
export function createRateLimiter({ windowMs = 60_000, max = 10, maxPeers = 10_000, now = Date.now } = {}) {
  const buckets = new Map()
  let nextSweep = 0
  return function rateLimit(req, res, next) {
    const time = now()
    if (time >= nextSweep) {
      for (const [key, bucket] of buckets) if (bucket.resetAt <= time) buckets.delete(key)
      nextSweep = time + windowMs
    }
    const key = req.ip || req.socket.remoteAddress || 'unknown'
    let bucket = buckets.get(key)
    if (!bucket || bucket.resetAt <= time) {
      if (!bucket && buckets.size >= maxPeers) {
        res.set('Retry-After', String(Math.max(1, Math.ceil((nextSweep - time) / 1000))))
        return res.status(503).json({ error: 'Analysis temporarily unavailable. Please try again later.' })
      }
      bucket = { count: 0, resetAt: time + windowMs }
      buckets.set(key, bucket)
    }
    res.set('Cache-Control', 'no-store')
    res.set('RateLimit-Limit', String(max))
    res.set('RateLimit-Remaining', String(Math.max(0, max - bucket.count - 1)))
    if (bucket.count >= max) {
      const seconds = Math.max(1, Math.ceil((bucket.resetAt - time) / 1000))
      res.set('Retry-After', String(seconds))
      res.set('RateLimit-Remaining', '0')
      return res.status(429).json({ error: 'Too many analysis requests. Please try again later.' })
    }
    bucket.count++
    next()
  }
}
