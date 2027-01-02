// Zero-dependency Anthropic Messages API client for Vercel serverless functions.
// Omits `temperature` so newer Claude models (which reject explicit temperature) never HTTP 400.
// Never logs participant input or output content.

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'

export function parseJsonFromText(raw) {
  const txt = String(raw || '').trim()
  if (!txt) {
    const err = new Error('Empty model response')
    err.code = 'json_parse_error'
    throw err
  }
  const fenced = txt.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1].trim() : txt
  const firstBrace = candidate.indexOf('{')
  const lastBrace = candidate.lastIndexOf('}')
  if (firstBrace < 0 || lastBrace < firstBrace) {
    const err = new Error('Model response did not contain JSON object')
    err.code = 'json_parse_error'
    throw err
  }
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1))
  } catch {
    const err = new Error('Malformed JSON in model response')
    err.code = 'json_parse_error'
    throw err
  }
}

export async function callClaudeJson({
  apiKey = process.env.ANTHROPIC_API_KEY,
  model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
  system,
  userMessage,
  maxTokens = 2000,
  timeoutMs = 30_000,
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
        system,
        messages: [{ role: 'user', content: userMessage }]
      })
    })

    if (!res.ok) {
      const err = new Error(`Anthropic API HTTP ${res.status}`)
      err.code = `upstream_http_${res.status}`
      throw err
    }

    const data = await res.json()
    const textBlocks = (data.content || [])
      .filter(b => b && b.type === 'text' && typeof b.text === 'string')
      .map(b => b.text)
      .join('\n')

    return parseJsonFromText(textBlocks)
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const te = new Error('Anthropic API timeout')
      te.code = 'timeout'
      throw te
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}
