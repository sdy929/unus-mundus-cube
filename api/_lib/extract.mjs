// Step 1: Symbolism-blind scene fact extractor.
// Sees ZERO book meanings or personality symbolism so it cannot bend observed imagery to fit a meaning.
import { callClaudeJson } from './anthropic.mjs'

const EXTRACT_SYSTEM = `You extract literal, observed visual facts from a participant's imagined desert scene (Desert, Cube, Ladder, Horse, Storm, Flowers).

CRITICAL RULES:
- Do NOT interpret, psychoanalyze, or assign any symbolic meaning whatsoever.
- Record ONLY what the participant actually described. If something is unmentioned, use null.
- Preserve negations ("not floating", "isn't dying") and distinguish feared/expected events from observed outcomes.
- If an image is unusual or impossible, keep it verbatim in "unusualDetails" and do NOT force it into a mismatched category.
- Return ONLY a compact, single-line minified JSON object (no markdown fences, no extra whitespace, omit null/false/empty fields where possible) matching the schema below:

JSON schema:
{
  "desert": {
    "terrain": "dunes" | "mountains" | "cliffs" | "flat" | "rolling" | "wash" | null,
    "bare": boolean,
    "cacti": boolean,
    "palms": boolean,
    "water": boolean,
    "time": string | null,
    "atmosphere": string | null
  },
  "cube": {
    "support": "ground" | "floating" | "hill" | "pedestal" | "hollow" | "pyramid" | null,
    "contact": "flat" | "edge" | "point" | null,
    "subtypes": string[], // e.g. "quiet-rebel", "stand-my-ground", "hiding-out", "intuitive", "eccentric", "lone-crusader", "principled-perfectionist"
    "size": "small" | "medium" | "large" | "extra-large" | null,
    "distance": "near" | "medium" | "far" | null,
    "materialFamily": "glass" | "stone" | "ice" | "metal" | "wood" | "water" | "air" | "plastic" | "jewel" | null,
    "transparent": boolean | null,
    "interiorEmphasized": boolean,
    "horizonBisected": boolean,
    "mobility": "spinning" | "turning" | "tumbling" | null,
    "adjectives": string[]
  },
  "ladder": {
    "absent": boolean,
    "position": "leaning" | "standing-near" | "standing-far" | "lying-down" | "inside-cube" | "underground" | null,
    "isBridge": boolean,
    "materialFamily": "wood" | "metal" | "rope" | "glass" | "stone" | "plastic" | "jewel" | null,
    "materialVsCube": "same" | "different" | null,
    "relativeHeight": "same" | "shorter" | "taller" | null,
    "rungs": string | null
  },
  "horse": {
    "absent": boolean,
    "tack": "plain" | "naked" | "fancy" | null,
    "behaviors": string[], // e.g. "near-cube", "tied", "circling", "on-top", "licking", "inside-cube", "near-ladder", "ridden-by-you", "ridden-by-other", "lying-down", "acting-up", "background", "leaving", "grazing", "hungry-thirsty", "dead"
    "appearance": string | null
  },
  "storm": {
    "absent": boolean,
    "type": "clouds" | "rain" | "wind" | "thunder" | "lightning" | "tornado" | "dust-devil" | "sandstorm" | "snowstorm" | "rainbow" | null,
    "location": "past" | "approaching" | "overhead" | "inside-cube" | "horizon" | null,
    "containedSafely": boolean,
    "mood": string | null,
    "fearedVsActual": string | null,
    "effects": string[] // e.g. "blown-away", "buried", "horse-huddles", "sheltered-inside", "horse-runs-away", "no-effect", "lightning", "bloom"
  },
  "flowers": {
    "absent": boolean,
    "placement": "base" | "inside-cube" | "garden" | "near-ladder" | "near-horse" | "on-horse" | "under-storm" | "falling" | "scattered" | null,
    "eatenByHorse": boolean,
    "kind": string | null,
    "count": string | null,
    "weatherEffect": string | null
  },
  "crossElementNotes": string[],
  "unusualDetails": string[],
  "tags": string[]
}`

export async function extractSceneFacts(sceneText, opts = {}) {
  const labels = ['Desert', 'Cube', 'Ladder', 'Horse', 'Storm', 'Flowers']
  const formatted = labels
    .map((label, i) => `${label}: ${sceneText[i] ? sceneText[i] : '(not described / left open)'}`)
    .join('\n')

  const model = opts.model || process.env.ANTHROPIC_EXTRACT_MODEL || 'claude-haiku-4-5-20251001'
  return callClaudeJson({
    apiKey: opts.apiKey,
    model,
    system: EXTRACT_SYSTEM,
    userMessage: `Extract literal observed facts from this participant's scene:\n\n${formatted}`,
    maxTokens: 550,
    timeoutMs: opts.timeoutMs || 12_000,
    fetchImpl: opts.fetchImpl
  })
}
