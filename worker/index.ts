import { MAX_CHARS, MAX_IMAGE_BYTES } from '../shared/types.ts'
import { analyseText, readScreenshot, UserError } from './analyse.ts'

interface Env {
  GROQ_API_KEY: string
  LIMITER: RateLimit
}

// Images arrive as base64 text, which is a third bigger than the file.
const MAX_BODY = Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 1000

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/check') return reply(404, { error: 'Not found.' })
    if (request.method !== 'POST') return reply(405, { error: 'Use POST.' })
    try {
      const person = request.headers.get('CF-Connecting-IP') ?? 'local'
      const { success } = await env.LIMITER.limit({ key: person })
      if (!success) throw new UserError(429, 'That is a lot of checks. Wait a minute, then try again.')
      if (!env.GROQ_API_KEY) throw new UserError(500, 'The checker has not been set up yet (no API key).')

      if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) throw new UserError(413, 'That is too big to check.')
      const raw = await request.text()
      if (raw.length > MAX_BODY) throw new UserError(413, 'That is too big to check.')
      const input = readInput(raw)
      const text = 'image' in input ? await readScreenshot(env.GROQ_API_KEY, input.image) : input.text
      return reply(200, await analyseText(env.GROQ_API_KEY, text))
    } catch (e) {
      if (e instanceof UserError) return reply(e.status, { error: e.message })
      console.error('Unexpected error', e instanceof Error ? e.name : 'unknown')
      return reply(500, { error: 'Something went wrong. Please try again.' })
    }
  },
} satisfies ExportedHandler<Env>

// The start of every real PNG or JPG file, in base64.
const IMAGE = /^data:image\/(png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[A-Za-z0-9+/]+=*$/

function readInput(raw: string): { text: string } | { image: string } {
  let body: { text?: unknown; image?: unknown } | null
  try {
    body = JSON.parse(raw)
  } catch {
    throw new UserError(400, 'We could not read that request.')
  }
  if (typeof body?.image === 'string') {
    if (!IMAGE.test(body.image)) throw new UserError(400, 'That file is not a PNG or JPG picture.')
    return { image: body.image }
  }
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  if (!text) throw new UserError(400, 'Paste a message first.')
  if (text.length > MAX_CHARS) throw new UserError(400, `That message is too long. The limit is ${MAX_CHARS} characters.`)
  return { text }
}

function reply(status: number, data: unknown): Response {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}
