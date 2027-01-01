// Vercel Serverless Function: proxies short spoken answers to ElevenLabs Scribe STT.
// Keeps ELEVENLABS_API_KEY strictly server-side; stores nothing.
const MAX_AUDIO_BYTES = 5 * 1024 * 1024

function setCors(req, res) {
  const origin = req.headers.origin || ''
  if (
    origin === 'https://sdy929.github.io' ||
    origin === 'https://unus-mundus-cube.vercel.app' ||
    /^https:\/\/unus-mundus-cube(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')
}

function extFromMime(mime) {
  const m = String(mime || '').toLowerCase()
  if (m.includes('mp4') || m.includes('m4a') || m.includes('aac')) return 'm4a'
  if (m.includes('ogg')) return 'ogg'
  if (m.includes('wav')) return 'wav'
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3'
  return 'webm'
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body) return JSON.parse(req.body)
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_AUDIO_BYTES * 1.5) throw new Error('Payload too large')
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

module.exports = async (req, res) => {
  setCors(req, res)

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      configured: Boolean(process.env.ELEVENLABS_API_KEY)
    })
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) {
    res.status(503).json({ error: 'Speech transcription service not configured' })
    return
  }

  try {
    const { audioBase64, mimeType } = await readJsonBody(req)
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Missing audioBase64' })
      return
    }

    const buf = Buffer.from(audioBase64, 'base64')
    if (!buf.length) {
      res.status(400).json({ error: 'Empty audio' })
      return
    }
    if (buf.length > MAX_AUDIO_BYTES) {
      res.status(413).json({ error: 'Audio clip too large' })
      return
    }

    const cleanMime = String(mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm'
    const ext = extFromMime(cleanMime)
    const blob = new Blob([buf], { type: cleanMime })

    const form = new FormData()
    form.append('model_id', 'scribe_v1')
    form.append('language_code', 'eng')
    form.append('tag_audio_events', 'false')
    form.append('file', blob, `answer.${ext}`)

    const upstream = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: { 'xi-api-key': apiKey },
      body: form
    })

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '')
      res.status(502).json({ error: 'Transcription failed', status: upstream.status, detail: detail.slice(0, 200) })
      return
    }

    const data = await upstream.json()
    const rawText = typeof data.text === 'string' ? data.text : ''
    // Strip any residual non-speech bracketed/parenthetical audio tags
    const text = rawText.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim()

    res.status(200).json({ text })
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : 'Internal error' })
  }
}
