// Link checks in plain code. Nothing here ever opens a link: it only reads the address as text.
import type { Severity, Sign } from '../shared/types.ts'

// shortcut: a short hand-picked list, extend it when people report brands it misses
const BRANDS: Record<string, string[]> = {
  auspost: ['auspost.com.au'],
  australiapost: ['auspost.com.au'],
  mypost: ['auspost.com.au'],
  commbank: ['commbank.com.au'],
  netbank: ['commbank.com.au'],
  westpac: ['westpac.com.au'],
  anz: ['anz.com', 'anz.com.au'],
  nab: ['nab.com.au'],
  mygov: ['my.gov.au'],
  ato: ['ato.gov.au'],
  medicare: ['servicesaustralia.gov.au'],
  centrelink: ['servicesaustralia.gov.au'],
  linkt: ['linkt.com.au'],
  telstra: ['telstra.com', 'telstra.com.au'],
  optus: ['optus.com.au'],
  paypal: ['paypal.com'],
  amazon: ['amazon.com', 'amazon.com.au'],
  netflix: ['netflix.com'],
  apple: ['apple.com'],
  icloud: ['icloud.com'],
  microsoft: ['microsoft.com'],
  google: ['google.com', 'google.com.au'],
  facebook: ['facebook.com'],
  whatsapp: ['whatsapp.com'],
}

const SHORTENERS = new Set(
  'bit.ly tinyurl.com t.co goo.gl ow.ly is.gd buff.ly rebrand.ly cutt.ly rb.gy shorturl.at t.ly tiny.cc s.id bl.ink'.split(' '),
)
const ODD_ENDINGS = new Set(
  'top xyz click icu buzz cfd sbs tk ml ga cf gq cyou rest zip mov vip live online site shop info work support loan win bond'.split(' '),
)

// Both also read "hxxp" and "[.]", which people use to write links that can't be clicked.
const FULL_LINK = /\b(?:h(?:tt|xx)ps?:\/\/|www(?:\.|\[\.\]))[^\s<>"]+/gi
// Names like example.com/pay, or numbers like 203.0.113.9/login, with nothing in front.
const BARE_LINK = /(?<![\w.-])(?:(?:[a-z0-9-]+(?:\.|\[\.\]))+[a-z]{2,}(?![\w-])(?:\/[^\s<>"]*)?|(?:\d{1,3}\.){3}\d{1,3}[:/][^\s<>"]*)/g

const isOn = (host: string, site: string) => host === site || host.endsWith(`.${site}`)
/** Undoes common letter swaps, such as paypa1 and c0mmbank. */
const unswap = (s: string) => s.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w')

function oneLetterOff(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const rest = (s: string, skip: number) => s.slice(i + skip)
  return rest(a, 1) === rest(b, 1) || rest(a, 1) === rest(b, 0) || rest(a, 0) === rest(b, 1)
}

function imitates(host: string): string | null {
  const words = host.split(/[.-]/)
  for (const [brand, sites] of Object.entries(BRANDS)) {
    if (sites.some((s) => isOn(host, s))) return null
    // The real address used as a prefix, such as my.gov.au.refund.example
    const prefix = sites.find((s) => `.${host}`.includes(`.${s}.`))
    if (prefix) return prefix
    for (const w of words) {
      const long = brand.length >= 6
      if ([w, unswap(w)].some((x) => x === brand || (long && (x.startsWith(brand) || oneLetterOff(x, brand))))) return sites[0]
    }
  }
  return null
}

function problem(link: string): { why: string; severity: Severity } | null {
  const plain = link.replaceAll('[.]', '.').replace(/^hxxp/i, 'http')
  let url: URL
  try {
    url = new URL(/^https?:/i.test(plain) ? plain : `http://${plain}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\./, '')

  if (/^[\d.]+$/.test(host) || host.startsWith('['))
    return { severity: 'high', why: 'This link goes to a bare number instead of a name. Real companies almost never do that.' }
  if (url.username) return { severity: 'high', why: `The part before the @ is a trick. This link really goes to ${host}.` }
  const real = imitates(host)
  if (real) return { severity: 'high', why: `This address uses a well-known name, but it is not on that organisation’s website (${real}).` }
  if (host.includes('xn--')) return { severity: 'high', why: 'This address uses look-alike letters from another alphabet.' }
  if ([...SHORTENERS].some((s) => isOn(host, s)))
    return { severity: 'medium', why: 'This is a shortened link, so you cannot see where it really goes.' }
  const ending = host.split('.').pop()!
  if (ODD_ENDINGS.has(ending))
    return { severity: 'medium', why: `Web addresses ending in “.${ending}” are cheap to buy and often used in scams.` }
  return null
}

export function checkLinks(message: string): Sign[] {
  const signs: Sign[] = []
  const links = [...message.matchAll(FULL_LINK)]
  for (const m of message.matchAll(BARE_LINK)) {
    if (!links.some((l) => m.index >= l.index && m.index < l.index + l[0].length)) links.push(m)
  }
  for (const m of links) {
    const quote = m[0].replace(/[.,;:!?)'’”]+$/, '')
    const p = problem(quote)
    if (p) signs.push({ ...p, quote, start: m.index, end: m.index + quote.length, source: 'link' })
  }
  return signs
}
