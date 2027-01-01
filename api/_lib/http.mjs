// Shared HTTP, CORS, body-limit, and lightweight rate-limit helpers for Vercel serverless endpoints.
// Never logs participant scene text.

const DEFAULT_ALLOWED_ORIGINS = [
  'https://sdy929.github.io',
  'https://unus-mundus-cube.vercel.app'
]

const rateBuckets = new Map()

export function isAllowedOrigin(origin) {
  if (!origin) return false
  const extra = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
  if (DEFAULT_ALLOWED_ORIGINS.includes(origin) || extra.includes(origin)) return true
  if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) return true
  // Allow only this project's own Vercel preview deployments, not arbitrary *.vercel.app apps.
  if (/^https:\/\/unus-mundus-cube(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)) return true
  return false
}

export function setSecurityHeaders(req, res) {
  const origin = req.headers?.origin || ''
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')
}

export function checkRateLimit(req, { windowMs = 60_000, maxRequests = 12 } = {}) {
  const fwd = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = fwd || req.socket?.remoteAddress || 'unknown'
  const now = Date.now()
  const entry = rateBuckets.get(ip)
  if (!entry || now - entry.start >= windowMs) {
    rateBuckets.set(ip, { start: now, count: 1 })
    return { allowed: true, remaining: maxRequests - 1 }
  }
  entry.count += 1
  if (entry.count > maxRequests) {
    return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((windowMs - (now - entry.start)) / 1000) }
  }
  return { allowed: true, remaining: maxRequests - entry.count }
}

export async function readJsonBody(req, maxBytes = 64 * 1024) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body) {
    if (Buffer.byteLength(req.body, 'utf8') > maxBytes) throw new Error('Payload too large')
    return JSON.parse(req.body)
  }
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > maxBytes) throw new Error('Payload too large')
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}
