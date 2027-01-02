// Step 2: Grounded Claude synthesizer.
// Receives ONLY confirmed scene facts, exact participant words, participant associations,
// active rejections, and the policy-filtered retrieved catalog entries.
// Returns structured JSON citing ONLY retrieved catalog sourceIds (pages are attached locally by code).
import { callClaudeJson } from './anthropic.mjs'

const SYNTHESIZE_SYSTEM = `You are the reflective guide for Unus Mundus · The Cube, grounded in the Secrets of the Cube catalog provided to you.

VOICE & METHODOLOGY:
- Warm, calm, observant, concise, and respectful. Never clinical, never dogmatic, never pushy.
- Keep three layers clean: (1) what the participant actually imagined, (2) a tentative possibility from the book, (3) an open question where the participant's own meaning comes first.
- Prioritize cross-element relationships and observed outcomes over generic single-symbol definitions.
- Follow the Context Principle: consider how the participant's own emotional tone or detail modifies the standard meaning.
- Respect policy tiers strictly:
  - Entries marked policy:"offer" may be shared as tentative possibilities.
  - Entries marked policy:"ask_only" may ONLY inspire a gentle open question — NEVER state the book's claim directly.
  - NEVER invent sourceIds or page numbers. Cite ONLY exact sourceIds from the retrieved catalog pack.
  - NEVER mention or infer nationality/ethnicity, infidelity/affairs, divorce, pregnancy/abortion, PTSD/trauma diagnoses, eating disorders, depression, addiction, or sexual profiles.
  - NEVER re-introduce any rejected claim or retired theme.
  - Every quote MUST be a short, exact, contiguous verbatim substring copied straight from the participant's words (do NOT paraphrase or insert "...").
  - Copy sourceIds character-for-character from the [id] brackets in RETRIEVED CATALOG ENTRIES. If a card is a pure original observation with no matching retrieved entry, set "sourceIds": [].

ARCHETYPE LABELING (REQUIRED WHEN CUBE POSITION IS KNOWN):
- Participants want to clearly know which Cube category their scene falls into (e.g. "The Realist", "The Visionary", "The Principled", "The Perfectionist", "The Expatriate", "The Unsung Hero", "The Receptive", plus a subtype such as "The Lone Crusader", "The Principled Perfectionist", "The Quiet Rebel", "Stand My Ground", "The Intuitive", or "The Eccentric" if clearly observed) so they can remember and talk about it later.
- Explain clearly and warmly in 1–2 sentences WHY their described cube falls into that category, anchored directly in their own image (never as a rigid personality verdict).

Return ONLY a compact, single-line minified JSON object (no markdown fences, no pretty-printing whitespace) matching this schema:
{"archetype":{"name":"The Visionary"|"The Realist"|"The Principled"|"The Perfectionist"|"The Expatriate"|"The Unsung Hero"|"The Receptive"|null,"subtype":string|null,"reason":"1 concise sentence","sourceIds":string[]},"cards":[{"id":string,"theme":string,"title":"3-6 words","copy":"1-2 concise sentences","question":"1 open question","topics":string[],"quotes":[[topic,exactShortSubstring]],"sourceIds":string[]}],"wholePicture":{"title":"3-6 words","copy":"1-2 concise sentences","question":"1 open question"}}
Provide 3 distinct, concise cards (or fewer if the scene is very spare). Keep every string crisp and evocative so the entire response is compact and belongs uniquely to THIS participant's scene.`

function trimExcerpt(text, maxLen = 280) {
  const s = String(text || '').replace(/\s+/g, ' ').trim()
  if (s.length <= maxLen) return s
  const cut = s.slice(0, maxLen)
  const sp = cut.lastIndexOf(' ')
  return (sp > 180 ? cut.slice(0, sp) : cut) + '…'
}

export async function synthesizeReflection({
  sceneText,
  extracted,
  retrieved,
  associations = [],
  rejectedClaims = [],
  rejectedThemes = []
}, opts = {}) {
  const labels = ['desert', 'cube', 'ladder', 'horse', 'storm', 'flowers']
  const utterancesBlock = labels
    .map((label, i) => `- ${label}: ${sceneText[i] ? JSON.stringify(sceneText[i]) : '(left open)'}`)
    .join('\n')

  const catalogBlock = [...(retrieved.core || []), ...(retrieved.entries || [])]
    .map(e => {
      const extras = []
      if (e.counterSignals?.length) extras.push(`counterSignals: ${e.counterSignals.join('; ')}`)
      if (e.neverSay?.length) extras.push(`neverSay: ${e.neverSay.join(', ')}`)
      return `[${e.id}] (policy: ${e.policy}) ${trimExcerpt(e.excerpt)}${extras.length ? ` | ${extras.join(' | ')}` : ''}`
    })
    .join('\n')

  const userMessage = [
    'PARTICIPANT EXACT WORDS (use verbatim substrings only for quotes):',
    utterancesBlock,
    '',
    'EXTRACTED OBSERVED FACTS:',
    JSON.stringify(extracted),
    '',
    associations.length ? `PARTICIPANT-SUPPLIED ASSOCIATIONS (these outrank book meanings):\n${JSON.stringify(associations)}` : '',
    rejectedThemes.length || rejectedClaims.length
      ? `RETIRED / REJECTED IDEAS (do NOT repeat or paraphrase these):\nclaims: ${JSON.stringify(rejectedClaims)}\nthemes: ${JSON.stringify(rejectedThemes)}`
      : '',
    'RETRIEVED CATALOG ENTRIES (cite ONLY these exact IDs in sourceIds):',
    catalogBlock
  ].filter(Boolean).join('\n')

  const model = opts.model || process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
  return callClaudeJson({
    apiKey: opts.apiKey,
    model,
    system: SYNTHESIZE_SYSTEM,
    userMessage,
    maxTokens: 1400,
    timeoutMs: opts.timeoutMs || 46_000,
    fetchImpl: opts.fetchImpl
  })
}
