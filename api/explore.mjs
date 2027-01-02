// Vercel Serverless Function: Interactive 2–3 turn ta'wil exploration & Whole-Picture closing reflection (Phase 3).
// Pipeline: crisis check (scene + history + reply) → grounded Claude ta'wil turn/closing → deterministic policy & rejection-leak validator.
// Stateless, never logs participant text, returns { fallback: true } cleanly on unconfigured/upstream/validation failure.
import { setSecurityHeaders, checkRateLimit, readJsonBody } from './_lib/http.mjs'
import { generateExploreTurn, generateExploreClosing } from './_lib/explore-ai.mjs'
import { validateExploreTurn, validateExploreClosing } from './_lib/validate-explore.mjs'
import { checkCrisis, isRejectionReply, extractConceptTermsFromPrompt } from './_lib/shared.mjs'

export async function handleExploreRequest(req, res, deps = {}) {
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

  const rate = checkRateLimit(req, { windowMs: 60_000, maxRequests: 24 })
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
    const body = await readJsonBody(req, 64 * 1024)
    const action = body?.action === 'closing' ? 'closing' : 'turn'
    const sceneText = Array.isArray(body?.sceneText)
      ? body.sceneText.slice(0, 6).map(x => String(x || '').slice(0, 3000).trim())
      : []

    if (sceneText.length !== 6 || sceneText.every(t => !t)) {
      res.status(400).json({ ok: false, fallback: true, error: 'Invalid sceneText' })
      return
    }

    const history = Array.isArray(body.history)
      ? body.history.slice(0, 5).map(t => ({
          technique: String(t?.technique || 'free-associate').slice(0, 40),
          focusTopic: String(t?.focusTopic || 'scene').slice(0, 30),
          focusConcept: String(t?.focusConcept || '').slice(0, 120),
          prompt: String(t?.prompt || '').slice(0, 1500),
          reply: String(t?.reply || '').slice(0, 2000)
        }))
      : []

    const userReply = String(body?.userReply || '').slice(0, 2000).trim()

    // Local crisis check across scene, exploration history, AND new user reply BEFORE any external LLM call
    const textsToCheck = [
      ...sceneText,
      ...history.map(t => t.reply),
      userReply
    ]
    for (const txt of textsToCheck) {
      const crisis = checkCrisis(txt)
      if (crisis.triggered) {
        res.status(200).json({ ok: true, mode: 'crisis', crisis })
        return
      }
    }

    const rejectedClaims = Array.isArray(body.rejectedClaims) ? body.rejectedClaims.slice(0, 30).map(String) : []
    const rejectedThemes = Array.isArray(body.rejectedThemes) ? body.rejectedThemes.slice(0, 30).map(String) : []
    const rejectedTerms = Array.isArray(body.rejectedTerms) ? body.rejectedTerms.slice(0, 50).map(String) : []
    const associations = Array.isArray(body.associations) ? body.associations.slice(0, 25) : []
    const cards = Array.isArray(body.cards) ? body.cards.slice(0, 5) : []
    const archetype = body.archetype && typeof body.archetype === 'object' ? body.archetype : null

    // Deterministically capture newly rejected terms if userReply pushed back on the last prompt
    const effectiveRejectedTerms = [...rejectedTerms]
    if (userReply && history.length && isRejectionReply(userReply)) {
      const last = history[history.length - 1]
      const derived = extractConceptTermsFromPrompt(last.prompt, last.focusConcept)
      effectiveRejectedTerms.push(...derived)
    }

    const payload = {
      sceneText,
      archetype,
      cards,
      history,
      userReply,
      associations,
      rejectedClaims,
      rejectedThemes,
      rejectedTerms: [...new Set(effectiveRejectedTerms)]
    }

    if (action === 'closing') {
      const closingFn = deps.generateExploreClosing || generateExploreClosing
      const rawClosing = await closingFn(payload, { apiKey, fetchImpl: deps.fetchImpl })
      const validated = validateExploreClosing(rawClosing, {
        rejectedThemes,
        rejectedTerms: payload.rejectedTerms
      })
      if (!validated.valid) {
        res.status(200).json({ ok: false, fallback: true, reason: 'validation_failed' })
        return
      }
      res.status(200).json({
        ok: true,
        mode: 'ai',
        closing: validated.closing
      })
      return
    }

    // Turn 1–3
    const turnFn = deps.generateExploreTurn || generateExploreTurn
    const rawTurn = await turnFn(payload, { apiKey, fetchImpl: deps.fetchImpl })
    const validated = validateExploreTurn(rawTurn, {
      rejectedThemes,
      rejectedTerms: payload.rejectedTerms
    })
    if (!validated.valid) {
      res.status(200).json({ ok: false, fallback: true, reason: 'validation_failed' })
      return
    }

    // Merge deterministically detected retired terms with any model-identified retired terms
    const mergedRetired = [...new Set([
      ...(validated.turn.retiredTerms || []),
      ...payload.rejectedTerms.filter(t => !rejectedTerms.includes(t))
    ])]

    res.status(200).json({
      ok: true,
      mode: 'ai',
      turn: {
        ...validated.turn,
        retiredTerms: mergedRetired
      }
    })
  } catch (err) {
    const reason = typeof err?.code === 'string' ? err.code : 'upstream_error'
    res.status(200).json({ ok: false, fallback: true, reason })
  }
}

export default async function handler(req, res) {
  return handleExploreRequest(req, res)
}
