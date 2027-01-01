// Grounded Claude ta'wil exploration generator for Phase 3 (api/explore.mjs).
// Implements the 4 self-interpretation techniques from 00-prompts-and-methodology.md:
//   1. free-associate (detail by detail)
//   2. kinesthetic ("become your cube")
//   3. puns (tentative verbal/visual wordplay, ask_only)
//   4. trusted-mirrors (optional closing nudge)
// Respects participant authority: if the participant rejects an idea, immediately retire it
// and pivot to the participant's own chosen words. Never reintroduce retired concepts.
import { callClaudeJson } from './anthropic.mjs'
import { CATALOG_PACK } from '../_catalog/pack.mjs'

const TAWIL_IDS = [
  'method.participant-authority',
  'method.context-principle',
  'method.inside-outside',
  'method.tawil.free-associate',
  'method.tawil.puns',
  'method.tawil.kinesthetic',
  'method.tawil.trusted-mirrors',
  'whole.magnetic-field',
  'whole.uniqueness'
]

function buildMethodologyBlock() {
  return TAWIL_IDS
    .map(id => CATALOG_PACK[id])
    .filter(Boolean)
    .map(e => `[${e.id}] (policy: ${e.policy}) ${e.excerpt}`)
    .join('\n')
}

const EXPLORE_TURN_SYSTEM = `You are the reflective guide for Unus Mundus · The Cube during the optional 2–3 turn interactive exploration (ta'wil) after the initial reflection.

VOICE & METHODOLOGY:
- Warm, unhurried, curious, natural, and concise (2–3 sentences maximum, ending with ONE clear open question).
- Participant authority comes first. Book symbolism is only a launching pad.
- Choose the single most fitting ta'wil technique for this turn:
  - "free-associate": Focus on ONE concrete image, relationship, or phrase from the participant's own words and ask what comes to mind without filtering.
  - "kinesthetic": Invite the participant to step inside their Cube bodily ("Imagine you are your cube...") and notice how its position, material, or closeness to the ladder/horse feels from the inside.
  - "puns": ONLY if a vivid word in their exact scene naturally invites gentle wordplay — strictly ask_only, tentative ("Does the word '...' happen to echo anything in your life, or is it just what you saw?"). Never force a pun.
  - "follow-participant": When the participant introduces a vivid phrase or real-life connection (or rejects an earlier idea), stay right with THEIR words.

HANDLING REJECTIONS (CRITICAL):
- If the participant pushes back, disagrees, or says an idea doesn't fit (e.g., "No...", "Not really...", "Actually, it wasn't..."):
  1. Set "acknowledgedRejection": true.
  2. List the rejected concept word(s) in "retiredTerms" (e.g., ["relief"]).
  3. Open your prompt by cleanly letting that idea go (e.g., "I’ll let that idea go.") and ask about a specific phrase THEY chose instead.
- NEVER reintroduce, paraphrase, or argue for any idea listed in RETIRED / REJECTED IDEAS.
- NEVER diagnose or mention nationality/ethnicity, infidelity, divorce, pregnancy/abortion, PTSD/trauma diagnoses, eating disorders, depression, addiction, or sexual profiles.

Return ONLY a valid JSON object matching this schema:
{
  "technique": "free-associate" | "kinesthetic" | "puns" | "follow-participant",
  "focusTopic": "desert" | "cube" | "ladder" | "horse" | "storm" | "flowers" | "scene",
  "focusConcept": string,
  "focusQuote": string,
  "prompt": string,
  "acknowledgedRejection": boolean,
  "retiredTerms": string[],
  "association": string | null
}`

const EXPLORE_CLOSING_SYSTEM = `You are the reflective guide for Unus Mundus · The Cube crafting the Whole-Picture Closing Reflection at the end of a participant's optional exploration.

VOICE & GOALS:
- Warm, calm, concise, and deeply personal to THIS participant's scene and their own exploration words.
- Embody "Through the many, you arrive at the One": weave together 2–3 concrete details from their scene with the meaning/phrases THEY discovered during exploration.
- End with ONE resonant personal question that could ONLY have come from their specific scene and what they shared.
- Include a brief, gentle "mirrorNote" inspired by Technique 4 (Trusted Mirrors): inviting them, if they ever wish, to notice what catches the eye of someone who knows them well.
- STRICT PROHIBITION: NEVER mention, echo, or paraphrase ANY concept in RETIRED / REJECTED IDEAS. If the participant rejected an interpretation (for instance, "relief"), that word and idea must be 100% absent from title, copy, and question.
- NEVER diagnose or mention nationality/ethnicity, infidelity, divorce, pregnancy/abortion, PTSD/trauma diagnoses, eating disorders, depression, addiction, or sexual profiles.

Return ONLY a valid JSON object matching this schema:
{
  "title": string,
  "copy": string,
  "question": string,
  "mirrorNote": string
}`

function formatContext({
  sceneText = [],
  archetype = null,
  cards = [],
  history = [],
  userReply = '',
  associations = [],
  rejectedClaims = [],
  rejectedThemes = [],
  rejectedTerms = []
}) {
  const labels = ['desert', 'cube', 'ladder', 'horse', 'storm', 'flowers']
  const sceneBlock = labels
    .map((label, i) => `- ${label}: ${sceneText[i] ? JSON.stringify(sceneText[i]) : '(left open)'}`)
    .join('\n')

  const historyBlock = (history || []).length
    ? history.map((t, i) =>
        `Turn ${i + 1} [${t.technique || 'explore'}]\nGuide: ${t.prompt}\nParticipant: ${t.reply || '(awaiting reply)'}`
      ).join('\n\n')
    : '(No prior exploration turns yet — generate Turn 1 opening exploration prompt.)'

  const retiredAll = [
    ...(rejectedClaims || []),
    ...(rejectedThemes || []),
    ...(rejectedTerms || [])
  ].filter(Boolean)

  return [
    'PARTICIPANT EXACT SCENE:',
    sceneBlock,
    '',
    archetype && archetype.name
      ? `CONFIRMED CUBE ARCHETYPE: ${archetype.name}${archetype.subtype ? ` (${archetype.subtype})` : ''}`
      : '',
    cards && cards.length
      ? `ACTIVE REFLECTIONS SHOWN:\n${cards.map(c => `- ${c.title}: ${c.copy}`).join('\n')}`
      : '',
    associations && associations.length
      ? `PARTICIPANT-SUPPLIED ASSOCIATIONS (outrank book meanings):\n${JSON.stringify(associations)}`
      : '',
    retiredAll.length
      ? `RETIRED / REJECTED IDEAS (STRICTLY FORBIDDEN — DO NOT USE OR PARAPHRASE):\n${JSON.stringify([...new Set(retiredAll)])}`
      : '',
    '',
    'EXPLORATION DIALOGUE SO FAR:',
    historyBlock,
    userReply ? `\nLATEST PARTICIPANT REPLY:\n${JSON.stringify(userReply)}` : '',
    '',
    'TA\'WIL METHODOLOGY REFERENCE:',
    buildMethodologyBlock()
  ].filter(Boolean).join('\n')
}

export async function generateExploreTurn(payload, opts = {}) {
  const model = opts.model || process.env.ANTHROPIC_MODEL || 'claude-opus-5-6'
  return callClaudeJson({
    apiKey: opts.apiKey,
    model,
    system: EXPLORE_TURN_SYSTEM,
    userMessage: formatContext(payload),
    maxTokens: 700,
    temperature: 0.35,
    timeoutMs: opts.timeoutMs || 22_000,
    fetchImpl: opts.fetchImpl
  })
}

export async function generateExploreClosing(payload, opts = {}) {
  const model = opts.model || process.env.ANTHROPIC_MODEL || 'claude-opus-5-6'
  return callClaudeJson({
    apiKey: opts.apiKey,
    model,
    system: EXPLORE_CLOSING_SYSTEM,
    userMessage: formatContext(payload),
    maxTokens: 900,
    temperature: 0.35,
    timeoutMs: opts.timeoutMs || 24_000,
    fetchImpl: opts.fetchImpl
  })
}
