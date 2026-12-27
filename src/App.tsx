import { type ChangeEvent, type FormEvent, useRef, useState } from 'react'
import { version } from '../package.json'
import { MAX_CHARS, MAX_IMAGE_BYTES, type Result } from '../shared/types.ts'
import Advice from './Advice.tsx'
import { EXAMPLES } from './examples.ts'
import Results from './Results.tsx'

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

export default function App() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState<{ label: string; text?: string; image?: string } | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const output = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  const show = () => requestAnimationFrame(() => output.current?.scrollIntoView({ block: 'start' }))

  async function check(body: { text: string } | { image: string }) {
    setBusy({ label: 'image' in body ? 'Reading your screenshot…' : 'Checking the message…', ...body })
    setError('')
    setResult(null)
    show()
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await res.json()) as Result & { error: string }
      if (res.ok) setResult(data)
      else setError(data.error)
    } catch {
      setError('We could not reach the checker. Check your internet connection, then try again.')
    }
    setBusy(null)
    show()
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (text.trim()) check({ text })
    else setError('Paste a message first.')
  }

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // so choosing the same file again still works
    if (!file) return
    setResult(null)
    if (!['image/png', 'image/jpeg'].includes(file.type)) return setError('Choose a PNG or JPG picture.')
    if (file.size > MAX_IMAGE_BYTES) return setError('That picture is over 3 MB. Crop it to just the message, then try again.')
    try {
      const image = await readFile(file)
      setText('')
      check({ image })
    } catch {
      setError('We could not open that picture. Try another one.')
    }
  }

  function again() {
    setText('')
    setResult(null)
    window.scrollTo(0, 0)
    input.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <main>
        <div className="hero">
          <div className="wrap">
            <p className="brand">
              <img src="/favicon.svg" alt="" width="44" height="44" />
              Sus Check
            </p>
            <div className="columns">
              <div>
                <h1>
                  See what’s <span className="sweep">sus</span> in a message
                </h1>
                <p className="lead">Got a text or email that feels off? See the exact warning signs, and what to do next.</p>
              </div>
            <form onSubmit={submit}>
              <label htmlFor="message">Paste the text or email</label>
              <textarea ref={input} id="message" rows={4} placeholder="Your parcel is on hold. Pay $2.99 to…" maxLength={MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} />
              <div className="actions">
                <button className="primary" disabled={!!busy}>
                  {busy?.label ?? 'Check message'}
                </button>
                <label className={busy ? 'upload disabled' : 'upload'}>
                  Upload a screenshot
                  <input type="file" accept="image/png,image/jpeg" disabled={!!busy} onChange={upload} />
                </label>
              </div>
              <div className="examples">
                <span>Or try an example:</span>
                {EXAMPLES.map((x) => (
                  <button
                    type="button"
                    key={x.label}
                    disabled={!!busy}
                    onClick={() => {
                      setText(x.text)
                      check({ text: x.text })
                    }}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
              <p className="privacy">
                We don’t store messages or screenshots. They are sent to an AI provider (Cloudflare, or Groq as a backup) to be checked, so cover
                or remove names, account numbers and codes first.
              </p>
            </form>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div ref={output} className="output" aria-live="polite">
            {error && <p className="error">{error}</p>}
            {busy && (
              <section className="checking">
                <h2>{busy.label}</h2>
                <div className="message">{busy.image ? <img src={busy.image} alt="Your screenshot" /> : busy.text}</div>
              </section>
            )}
            {result && <Results result={result} onAgain={again} />}
          </div>
          <Advice />
        </div>
      </main>
      <footer className="wrap">Sus Check can make mistakes, so always check another way. Version {version}</footer>
    </>
  )
}
