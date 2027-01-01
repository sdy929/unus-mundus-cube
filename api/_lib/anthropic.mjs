// Zero-dependency Anthropic Messages API client for Vercel serverless functions.
// Never logs participant input or output content.

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'

export function parseJsonFromText(raw) {
  const txt = String(raw || '').trim()
  if (!txt) throw new Error('Empty model response')
  const fenced = txt.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : txt
  const firstBrace = candidate.indexOf('{')
  const lastBrace = candidate.lastIndexOf('}')
  if (firstBrace < 0 || lastBrace < firstBrace) {
    throw new Error('Model response did not contain JSON object')
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1))
}

export async function callClaudeJson({
  apiKey = process.env.ANTHROPIC_API_KEY,
  model = process.env.ANTHROPIC_MODEL || 'claude-opus-5-6',
  system,
  userMessage,
  maxTokens = 1600,
  temperature = 0.2,
  timeoutMs = 22_000,
  fetchImpl = fetch
}) {
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetchImpl(ANTHROPIC_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': ANTHROPIC_VERSION
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        temperature,
        system,
        messages: [{ role: 'user', content: userMessage }]
      })
    })

    if (!res.ok) {
      throw new Error(`Anthropic API HTTP ${res.status}`)
    }

    const data = await res.json()
    const textBlocks = (data.content || [])
      .filter(b => b && b.type === 'text' && typeof b.text === 'string')
      .map(b => b.text)
      .join('\n')

    return parseJsonFromText(textBlocks)
  } finally {
    clearTimeout(timer)
  }
}
