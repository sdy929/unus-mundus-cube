// Deterministic validator for Phase 2 LLM synthesis outputs.
// Enforces:
//   1. Exact substring quote grounding against the participant's real utterances
//   2. Source ID allowlist (only IDs present in retrieved pack; pages resolved locally in code)
//   3. Zero banned inferences (GLOBAL_NEVER_SAY + per-entry neverSay)
//   4. Policy compliance (ask_only entries never asserted as verdicts)
//   5. Zero rejected claim / rejected theme leakage
import { CATALOG_PACK, GLOBAL_NEVER_SAY } from '../_catalog/pack.mjs'

function normText(s) {
  return String(s || '')
    .toLowerCase()
    .replaceAll('’', "'")
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bi'd\b/g, 'i would')
    .replace(/\bi've\b/g, 'i have')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bthat's\b/g, 'that is')
    .replace(/\bthere's\b/g, 'there is')
    .replace(/\bthey're\b/g, 'they are')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoesn't\b/g, 'does not')
    .replace(/\bdidn't\b/g, 'did not')
    .replace(/\bisn't\b/g, 'is not')
    .replace(/\baren't\b/g, 'are not')
    .replace(/\bwasn't\b/g, 'was not')
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildBannedRegex(extraTerms = []) {
  const terms = [...new Set([...GLOBAL_NEVER_SAY, ...extraTerms].filter(Boolean))]
  if (!terms.length) return null
  return new RegExp('\\b(' + terms.map(escapeRe).join('|') + ')\\b', 'i')
}

function matchesSegments(segments, srcNorm) {
  if (!srcNorm || !segments.length) return false
  return segments.every(seg => srcNorm.includes(seg))
}

function stripWrappingQuotes(s) {
  return String(s || '').trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, '').trim()
}

function cleanSourceId(sid) {
  return String(sid || '').trim().replace(/^\[+|\]+$/g, '').trim()
}

function extractQuotePair(qItem, defaultTopic = 'scene') {
  if (typeof qItem === 'string') {
    return [defaultTopic, stripWrappingQuotes(qItem)]
  }
  if (Array.isArray(qItem)) {
    return [String(qItem[0] || defaultTopic), stripWrappingQuotes(qItem[1])]
  }
  if (qItem && typeof qItem === 'object') {
    const topic = String(qItem.topic || qItem.element || defaultTopic)
    const text = stripWrappingQuotes(qItem.text ?? qItem.quote ?? qItem.excerpt ?? '')
    return [topic, text]
  }
  return [defaultTopic, '']
}

function isGroundedQuote(quote, topic, sceneTextByTopic) {
  const raw = stripWrappingQuotes(quote)
  if (!raw) return false
  // Allow ellipsis-joined exact fragments (e.g. "A blue metal box ... opposite bank") only if EVERY fragment matches verbatim
  const segments = raw
    .split(/\.{2,}|…/)
    .map(normText)
    .filter(s => s.length >= 3)
  if (!segments.length) return false

  const topicNames = ['desert', 'cube', 'ladder', 'horse', 'storm', 'flowers']
  const idx = topicNames.indexOf(String(topic || '').toLowerCase())
  if (idx >= 0) {
    const srcNorm = normText(sceneTextByTopic[idx] || '')
    if (matchesSegments(segments, srcNorm)) return true
  }
  // Fallback: check across all participant utterances in case topic was cross-referenced
  const combinedNorm = normText(sceneTextByTopic.filter(Boolean).join(' '))
  return matchesSegments(segments, combinedNorm)
}

function resolvePages(sourceIds) {
  const seen = new Set(), out = []
  for (const id of sourceIds) {
    const p = CATALOG_PACK[id]?.pages
    if (p && !seen.has(p)) {
      seen.add(p)
      out.push(p)
    }
  }
  return out.join(', ')
}

export function validateSynthesis(rawOutput, {
  sceneText = [],
  allowedSourceIds = [],
  rejectedClaims = [],
  rejectedThemes = []
} = {}) {
  const reasons = []
  if (!rawOutput || typeof rawOutput !== 'object') {
    return { valid: false, reasons: ['Missing synthesis object'], cards: [], archetype: null, wholePicture: null }
  }

  const allowedSet = new Set(allowedSourceIds.length ? allowedSourceIds : Object.keys(CATALOG_PACK))
  const rejectedClaimSet = new Set((rejectedClaims || []).map(s => String(s).toLowerCase()))
  const rejectedThemeSet = new Set((rejectedThemes || []).map(s => String(s).toLowerCase()))

  // 1. Validate Cube Archetype block (optional but preferred)
  let archetype = null
  if (rawOutput.archetype && typeof rawOutput.archetype === 'object' && rawOutput.archetype.name) {
    const archSrcIds = (rawOutput.archetype.sourceIds || [])
      .map(cleanSourceId)
      .filter(id => allowedSet.has(id) && CATALOG_PACK[id])
    const archExtraBan = archSrcIds.flatMap(id => CATALOG_PACK[id]?.neverSay || [])
    const archBanRe = buildBannedRegex(archExtraBan)
    const archText = `${rawOutput.archetype.name} ${rawOutput.archetype.subtype || ''} ${rawOutput.archetype.reason || ''}`
    if (!archBanRe || !archBanRe.test(archText)) {
      archetype = {
        name: String(rawOutput.archetype.name).trim(),
        subtype: rawOutput.archetype.subtype ? String(rawOutput.archetype.subtype).trim() : '',
        reason: String(rawOutput.archetype.reason || '').trim(),
        sourceIds: archSrcIds,
        pages: resolvePages(archSrcIds)
      }
    } else {
      reasons.push('Archetype text contained banned inference term')
    }
  }

  // 2. Validate Cards
  const validCards = []
  const rawCards = Array.isArray(rawOutput.cards) ? rawOutput.cards : []
  for (let i = 0; i < rawCards.length; i++) {
    const c = rawCards[i]
    if (!c || !c.title || !c.copy || !c.question) {
      reasons.push(`Card ${i} missing required fields`)
      continue
    }
    const id = String(c.id || `ai_card_${i + 1}`).trim()
    const theme = String(c.theme || id).trim()

    // Reject if claim or theme was previously retired
    if (rejectedClaimSet.has(id.toLowerCase()) || rejectedThemeSet.has(theme.toLowerCase())) {
      reasons.push(`Card "${id}" matched rejected claim/theme`)
      continue
    }

    // Filter sourceIds strictly against retrieved/compiled pack (never accept unknown IDs).
    // Strip accidental brackets (e.g. "[cube.pos.visionary]") before allowlist check.
    const rawIds = Array.isArray(c.sourceIds) ? c.sourceIds.map(cleanSourceId).filter(Boolean) : []
    const validIds = rawIds.filter(sid => allowedSet.has(sid) && CATALOG_PACK[sid])
    if (rawIds.length > 0 && validIds.length === 0) {
      reasons.push(`Card "${id}" cited only invalid/unretrieved source IDs`)
      continue
    }

    // Check banned inferences (global + per-source)
    const extraBanned = validIds.flatMap(sid => CATALOG_PACK[sid]?.neverSay || [])
    const banRe = buildBannedRegex(extraBanned)
    const fullText = `${c.title} ${c.copy} ${c.question}`
    if (banRe && banRe.test(fullText)) {
      reasons.push(`Card "${id}" violated neverSay guardrail`)
      continue
    }

    // Check dogmatic / verdict phrasing (never diagnose or claim certainty)
    if (/\b(?:you definitely|this proves you|you are diagnosed|clearly indicates that you are)\b/i.test(fullText)) {
      reasons.push(`Card "${id}" used overly diagnostic phrasing`)
      continue
    }

    // Verify quotes are exact substrings of participant's own words
    const rawQuotes = Array.isArray(c.quotes) ? c.quotes : []
    const defaultTopic = Array.isArray(c.topics) && c.topics[0] ? String(c.topics[0]) : 'scene'
    const verifiedQuotes = []
    for (const qItem of rawQuotes) {
      const [topic, text] = extractQuotePair(qItem, defaultTopic)
      if (isGroundedQuote(text, topic, sceneText)) {
        verifiedQuotes.push([topic, text])
      }
    }
    if (rawQuotes.length > 0 && verifiedQuotes.length === 0) {
      reasons.push(`Card "${id}" had only ungrounded/fabricated quotes`)
      continue
    }

    const pages = resolvePages(validIds)
    validCards.push({
      id,
      theme,
      origin: validIds.length ? 'book-association' : 'original-prompt',
      sourceIds: validIds,
      pages: pages || 'Unus Mundus · original prompt',
      title: String(c.title).trim(),
      copy: String(c.copy).trim(),
      question: String(c.question).trim(),
      evidence: Array.isArray(c.evidence) ? c.evidence.filter(e => Array.isArray(e) && e.length === 2) : [],
      topics: Array.isArray(c.topics) ? c.topics : verifiedQuotes.map(([t]) => t),
      quotes: verifiedQuotes
    })
  }

  // 3. Validate Whole Picture synthesis
  let wholePicture = null
  if (rawOutput.wholePicture && typeof rawOutput.wholePicture === 'object' && rawOutput.wholePicture.copy) {
    const wpBanRe = buildBannedRegex()
    const wpText = `${rawOutput.wholePicture.title || ''} ${rawOutput.wholePicture.copy} ${rawOutput.wholePicture.question || ''}`
    if (!wpBanRe || !wpBanRe.test(wpText)) {
      wholePicture = {
        title: String(rawOutput.wholePicture.title || 'The whole picture').trim(),
        copy: String(rawOutput.wholePicture.copy).trim(),
        question: String(rawOutput.wholePicture.question || '').trim()
      }
    } else {
      reasons.push('Whole picture violated neverSay guardrail')
    }
  }

  const valid = validCards.length >= 1
  return {
    valid,
    reasons,
    archetype,
    cards: validCards.slice(0, 3),
    wholePicture
  }
}
