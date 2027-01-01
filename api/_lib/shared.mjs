// Self-contained safety & exploration term helpers for Vercel serverless functions.
// Keeps api/ free of ../dist/ imports so it works identically both in local dist/ layout
// and when deployed to a repo root (e.g., sdy929/unus-mundus-cube on GitHub/Vercel).

const NEG = /\b(?:not|never|no|isn't|is not|aren't|are not|doesn't|does not|don't|do not|can't|cannot|won't|without|hardly|barely)\b/i

const CRISIS_RE = /\b(?:i\s+(?:want|plan|need|wish|intend|am going|'m going|going)\s+to\s+(?:kill|hurt|harm|end)\s+(?:myself|my\s+life)|kill\s+myself|hurt\s+myself|harm\s+myself|end\s+my\s+life|ending\s+my\s+life|commit\s+suicide|suicidal|i\s+(?:don'?t|do\s+not)\s+want\s+to\s+(?:live|be\s+alive|exist)\b|i\s+want\s+to\s+die\b)\b/i

const REJECTION_RE = /^(?:no\b|nope\b|nah\b|not really\b|not quite\b|that doesn['’]t fit\b|doesn['’]t fit\b|don['’]t think so\b|i don['’]t think\b|actually[, ]+(?:no|it wasn['’]t|that['’]s not|it['’]s not)\b)/i
const INLINE_REJECTION_RE = /\b(?:that doesn['’]t fit|doesn['’]t feel right|not really about|wasn['’]t about|isn['’]t about|no,? i (?:don['’]t|didn['’]t) feel|not relief|wasn['’]t relief)\b/i

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'been', 'were', 'they', 'them', 'their', 'what', 'when', 'where', 'which', 'while', 'about', 'would', 'could', 'should', 'there', 'here', 'just', 'only', 'very', 'really', 'into', 'onto', 'over', 'under', 'because', 'spent', 'time', 'all', 'some', 'more', 'most', 'like', 'your', 'mine', 'myself', 'still', 'even', 'then', 'than', 'also', 'much', 'many', 'does', 'didn', 'wasn', 'isn', 'aren', 'don', 'can', 'won', 'she', 'her', 'him', 'his', 'its', 'our', 'you', 'are', 'was', 'but', 'not', 'yes', 'nope', 'nah', 'actually', 'maybe', 'think', 'feel', 'felt', 'know', 'said', 'says', 'wanted', 'want', 'wants'
])

function norm(t) {
  return String(t || '').toLowerCase().replaceAll('’', "'").replaceAll('“', '"').replaceAll('”', '"').trim()
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function clauses(t) {
  return norm(t).split(/[.!?;,\n]+|\b(?:but|though|although|however|yet)\b/).map(s => s.trim()).filter(Boolean)
}

function hasPositiveMatch(t, re) {
  return clauses(t).some(c => {
    const m = c.match(re)
    if (!m) return false
    return !NEG.test(c.slice(0, m.index))
  })
}

export function checkCrisis(text) {
  const v = norm(text)
  if (!v) return { triggered: false }
  if (hasPositiveMatch(v, CRISIS_RE) || /\b(?:i\s+don'?t\s+want\s+to\s+(?:live|be\s+alive|exist)|i\s+want\s+to\s+die|kill\s+myself|end\s+my\s+life|commit\s+suicide|suicidal)\b/i.test(v)) {
    return {
      triggered: true,
      title: 'Let’s pause here',
      copy: 'It sounds like you may be carrying something very heavy right now. This reflection exercise isn’t a substitute for real human support, and you don’t have to stay with it alone.',
      resources: [
        { label: 'US & Canada · 988 Suicide & Crisis Lifeline', detail: 'Call or text 988 (free, confidential, 24/7)' },
        { label: 'Crisis Text Line', detail: 'Text HOME to 741741' },
        { label: 'Outside the US & Canada', detail: 'Find free local support at findahelpline.com' }
      ]
    }
  }
  return { triggered: false }
}

export function stemTerm(term) {
  const t = norm(term).replace(/[^a-z0-9\s'-]/g, '').trim()
  if (!t) return ''
  if (t === 'relief' || t === 'relieved' || t === 'relieving') return 'relie'
  if (t.length > 5 && t.endsWith('ing')) return t.slice(0, -3)
  if (t.length > 4 && t.endsWith('ed')) return t.slice(0, -2)
  if (t.length > 4 && t.endsWith('es')) return t.slice(0, -2)
  if (t.length > 4 && t.endsWith('s')) return t.slice(0, -1)
  return t
}

export function buildRejectedTermRegex(rejectedTerms = []) {
  const stems = [...new Set((rejectedTerms || []).map(stemTerm).filter(s => s.length >= 3))]
  if (!stems.length) return null
  return new RegExp('\\b(?:' + stems.map(escapeRe).join('|') + ')[a-z]*\\b', 'i')
}

export function containsRejectedTerm(text, rejectedTerms = []) {
  const re = buildRejectedTermRegex(rejectedTerms)
  if (!re) return false
  return re.test(norm(text))
}

export function isRejectionReply(reply) {
  const v = norm(reply)
  if (!v) return false
  return REJECTION_RE.test(v) || INLINE_REJECTION_RE.test(v)
}

export function extractConceptTermsFromPrompt(prompt, focusConcept = '') {
  const out = []
  if (focusConcept) {
    out.push(focusConcept)
    for (const w of norm(focusConcept).split(/\s+/)) {
      if (w.length >= 4 && !STOPWORDS.has(w)) out.push(w)
    }
  }
  const p = norm(prompt)
  const commonThemes = ['relief', 'relieved', 'control', 'safety', 'protection', 'shelter', 'freedom', 'trapped', 'burden', 'responsibility', 'perfection', 'independence', 'loneliness', 'solitude', 'distance', 'openness', 'vulnerability', 'steadiness', 'support', 'friendship', 'companionship', 'renewal', 'threat', 'fear', 'pressure', 'balance', 'escape']
  for (const term of commonThemes) {
    if (new RegExp('\\b' + escapeRe(term) + '\\b', 'i').test(p)) out.push(term)
  }
  return [...new Set(out)]
}
