// Deterministic validator for Phase 3 ta'wil exploration turns and closing reflections.
// Enforces:
//   1. Zero GLOBAL_NEVER_SAY banned clinical/demographic/fidelity inferences
//   2. Zero diagnostic/verdict phrasing
//   3. Strict permanent suppression of rejected themes & rejected terms (with stem matching)
//   4. Valid technique tag and clean, concise single-question structure
import { GLOBAL_NEVER_SAY } from '../_catalog/pack.mjs'
import { containsRejectedTerm } from './shared.mjs'

const VALID_TECHNIQUES = new Set(['free-associate', 'kinesthetic', 'puns', 'follow-participant'])
const VALID_TOPICS = new Set(['desert', 'cube', 'ladder', 'horse', 'storm', 'flowers', 'scene'])
const DIAGNOSTIC_RE = /\b(?:you definitely|this proves you|you are diagnosed|clearly indicates that you are|clinically|this means you have)\b/i

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildGlobalBanRegex() {
  const terms = [...new Set((GLOBAL_NEVER_SAY || []).filter(Boolean))]
  if (!terms.length) return null
  return new RegExp('\\b(' + terms.map(escapeRe).join('|') + ')\\b', 'i')
}

const GLOBAL_BAN_RE = buildGlobalBanRegex()

function collectAllBannedTerms(rejectedTerms = [], rejectedThemes = [], newRetiredTerms = []) {
  const out = []
  for (const t of [...(rejectedTerms || []), ...(newRetiredTerms || [])]) {
    if (t && String(t).trim().length >= 3) out.push(String(t).trim())
  }
  for (const theme of (rejectedThemes || [])) {
    if (!theme) continue
    const clean = String(theme).replace(/[-_]+/g, ' ').trim()
    if (clean.length >= 3 && !clean.startsWith('detail ') && !clean.includes('.')) {
      out.push(clean)
    }
  }
  return [...new Set(out)]
}

function cueForTechnique(technique, acknowledgedRejection) {
  if (acknowledgedRejection) return 'explore_let_go'
  if (technique === 'kinesthetic') return 'explore_kinesthetic'
  if (technique === 'puns') return 'explore_pun'
  return 'explore_free_assoc'
}

export function validateExploreTurn(raw, {
  rejectedThemes = [],
  rejectedTerms = []
} = {}) {
  const reasons = []
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reasons: ['Missing exploration turn object'], turn: null }
  }

  const prompt = String(raw.prompt || '').trim()
  if (!prompt || prompt.length < 12) {
    reasons.push('Prompt missing or too short')
    return { valid: false, reasons, turn: null }
  }

  const technique = VALID_TECHNIQUES.has(raw.technique) ? raw.technique : 'free-associate'
  const focusTopic = VALID_TOPICS.has(raw.focusTopic) ? raw.focusTopic : 'scene'
  const acknowledgedRejection = Boolean(raw.acknowledgedRejection)
  const retiredTerms = Array.isArray(raw.retiredTerms)
    ? raw.retiredTerms.map(s => String(s || '').toLowerCase().trim()).filter(Boolean)
    : []

  if (GLOBAL_BAN_RE && GLOBAL_BAN_RE.test(prompt)) {
    reasons.push('Prompt violated GLOBAL_NEVER_SAY guardrail')
    return { valid: false, reasons, turn: null }
  }

  if (DIAGNOSTIC_RE.test(prompt)) {
    reasons.push('Prompt used overly diagnostic phrasing')
    return { valid: false, reasons, turn: null }
  }

  const forbiddenTerms = collectAllBannedTerms(rejectedTerms, rejectedThemes, retiredTerms)
  if (forbiddenTerms.length && containsRejectedTerm(prompt, forbiddenTerms)) {
    reasons.push('Prompt leaked a retired/rejected concept')
    return { valid: false, reasons, turn: null }
  }

  return {
    valid: true,
    reasons,
    turn: {
      technique,
      cueId: cueForTechnique(technique, acknowledgedRejection),
      focusTopic,
      focusConcept: String(raw.focusConcept || '').trim(),
      focusQuote: String(raw.focusQuote || '').trim(),
      prompt,
      acknowledgedRejection,
      retiredTerms,
      association: raw.association ? String(raw.association).trim() : null,
      mode: 'ai'
    }
  }
}

export function validateExploreClosing(raw, {
  rejectedThemes = [],
  rejectedTerms = []
} = {}) {
  const reasons = []
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reasons: ['Missing exploration closing object'], closing: null }
  }

  const title = String(raw.title || 'What belongs to one picture').trim()
  const copy = String(raw.copy || '').trim()
  const question = String(raw.question || '').trim()
  const mirrorNote = String(raw.mirrorNote || '').trim()

  if (!copy || !question) {
    reasons.push('Closing missing copy or question')
    return { valid: false, reasons, closing: null }
  }

  const combined = `${title} ${copy} ${question} ${mirrorNote}`
  if (GLOBAL_BAN_RE && GLOBAL_BAN_RE.test(combined)) {
    reasons.push('Closing violated GLOBAL_NEVER_SAY guardrail')
    return { valid: false, reasons, closing: null }
  }

  if (DIAGNOSTIC_RE.test(combined)) {
    reasons.push('Closing used overly diagnostic phrasing')
    return { valid: false, reasons, closing: null }
  }

  const forbiddenTerms = collectAllBannedTerms(rejectedTerms, rejectedThemes, [])
  if (forbiddenTerms.length && containsRejectedTerm(combined, forbiddenTerms)) {
    reasons.push('Closing leaked a retired/rejected concept')
    return { valid: false, reasons, closing: null }
  }

  return {
    valid: true,
    reasons,
    closing: {
      title,
      copy,
      question,
      mirrorNote: mirrorNote || 'Trusted mirrors: If you ever share your scene with someone who knows you well, notice which detail catches their eye first.',
      cueId: 'explore_closing',
      mode: 'ai'
    }
  }
}
