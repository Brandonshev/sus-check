// Finds an AI quote in the original message, ignoring case, spacing and curly quotes.
// Returns its position in the original, or null if the AI made it up.

function simplify(text: string) {
  let out = ''
  const positions: number[] = []
  for (let i = 0; i < text.length; i++) {
    let c = text[i]
    if (/\s/.test(c)) {
      if (out === '' || out.endsWith(' ')) continue
      c = ' '
    }
    c = c.replace(/[‘’]/, "'").replace(/[“”]/, '"').replace(/[‐‑–—]/, '-')
    const lower = c.toLowerCase()
    out += lower.length === 1 ? lower : c
    positions.push(i)
  }
  return { out, positions }
}

export function findQuote(message: string, quote: string): { start: number; end: number } | null {
  const needle = simplify(quote).out.trim()
  if (needle.length < 2) return null
  const { out, positions } = simplify(message)
  const at = out.indexOf(needle)
  if (at === -1) return null
  return { start: positions[at], end: positions[at + needle.length - 1] + 1 }
}
