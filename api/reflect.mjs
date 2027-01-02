// Vercel Serverless Function: Grounded Cube reflection via Anthropic Claude.
// Pipeline: crisis check → symbolism-blind extract → deterministic catalog retrieve → grounded synthesize → deterministic validate.
// Stateless, never logs participant scene text, returns { fallback: true } on any unconfigured/upstream/validation failure.
import { setSecurityHeaders, checkRateLimit, readJsonBody } from './_lib/http.mjs'
import { extractSceneFacts } from './_lib/extract.mjs'
import { retrieveCatalogEntries } from './_lib/retrieve.mjs'
import { synthesizeReflection } from './_lib/synthesize.mjs'
import { validateSynthesis } from './_lib/validate.mjs'
import { checkCrisis } from './_lib/shared.mjs'

export async function handleReflectRequest(req, res, deps = {}) {
  setSecurityHeaders(req, res)

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  const apiKey = deps.apiKey ?? process.env.ANTHROPIC_API_KEY

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      provider: 'anthropic',
      configured: Boolean(apiKey)
    })
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  const rate = checkRateLimit(req, { windowMs: 60_000, maxRequests: 15 })
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec || 60))
    res.status(429).json({ ok: false, fallback: true, error: 'Rate limit exceeded' })
    return
  }

  if (!apiKey) {
    res.status(200).json({ ok: false, fallback: true, reason: 'not_configured' })
    return
  }

  try {
    const body = await readJsonBody(req, 48 * 1024)
    const sceneText = Array.isArray(body?.sceneText)
      ? body.sceneText.slice(0, 6).map(x => String(x || '').slice(0, 3000).trim())
      : []

    if (sceneText.length !== 6 || sceneText.every(t => !t)) {
      res.status(400).json({ ok: false, fallback: true, error: 'Invalid sceneText' })
      return
    }

    // Local crisis check BEFORE any external LLM call
    for (const txt of sceneText) {
      const crisis = checkCrisis(txt)
      if (crisis.triggered) {
        res.status(200).json({ ok: true, mode: 'crisis', crisis })
        return
      }
    }

    const rejectedClaims = Array.isArray(body.rejectedClaims) ? body.rejectedClaims.slice(0, 30).map(String) : []
    const rejectedThemes = Array.isArray(body.rejectedThemes) ? body.rejectedThemes.slice(0, 30).map(String) : []
    const associations = Array.isArray(body.associations) ? body.associations.slice(0, 20) : []

    const extractFn = deps.extractSceneFacts || extractSceneFacts
    const synthesizeFn = deps.synthesizeReflection || synthesizeReflection

    // 1. Symbolism-blind extraction
    const extracted = await extractFn(sceneText, { apiKey, fetchImpl: deps.fetchImpl })

    // 2. Deterministic catalog retrieval & policy filtering (with deterministic sceneText safety-net tags)
    const retrieved = retrieveCatalogEntries(extracted, { sceneText, maxEntries: 14, rejectedThemes })
    const allowedSourceIds = [...retrieved.core, ...retrieved.entries].map(e => e.id)

    // 3. Grounded synthesis
    const rawSynthesis = await synthesizeFn({
      sceneText,
      extracted,
      retrieved,
      associations,
      rejectedClaims,
      rejectedThemes
    }, { apiKey, fetchImpl: deps.fetchImpl })

    // 4. Deterministic grounding, citation & policy validation
    const validated = validateSynthesis(rawSynthesis, {
      sceneText,
      allowedSourceIds,
      rejectedClaims,
      rejectedThemes
    })

    if (!validated.valid) {
      res.status(200).json({
        ok: false,
        fallback: true,
        reason: 'validation_failed',
        details: validated.reasons.slice(0, 5)
      })
      return
    }

    res.status(200).json({
      ok: true,
      mode: 'ai',
      archetype: validated.archetype,
      selected: validated.cards,
      wholePicture: validated.wholePicture
    })
  } catch (err) {
    // Graceful silent fallback; never leak internal error traces or participant text
    const reason = typeof err?.code === 'string' ? err.code : 'upstream_error'
    res.status(200).json({ ok: false, fallback: true, reason })
  }
}

export default async function handler(req, res) {
  return handleReflectRequest(req, res)
}
