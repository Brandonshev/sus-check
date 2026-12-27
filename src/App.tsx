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
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const output = useRef<HTMLDivElement>(null)

  async function check(body: { text: string } | { image: string }) {
    setBusy('image' in body ? 'Reading your screenshot…' : 'Checking the message…')
    setError('')
    setResult(null)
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
    setBusy('')
    output.current?.scrollIntoView({ block: 'start' })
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

  return (
    <>
      <header>
        <img src="/favicon.svg" alt="" width="56" height="56" />
        <div>
          <h1>Sus Check</h1>
          <p>Not sure about a message? See the exact warning signs, and what to do next.</p>
        </div>
      </header>
      <main>
        <form onSubmit={submit}>
          <label htmlFor="message">Paste the text or email</label>
          <textarea id="message" rows={5} maxLength={MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="actions">
            <button className="primary" disabled={!!busy}>
              <span aria-live="polite">{busy || 'Check message'}</span>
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
        <div ref={output} className="output" aria-live="polite">
          {error && <p className="error">{error}</p>}
          {result && <Results result={result} />}
        </div>
        <Advice />
      </main>
      <footer>Sus Check can make mistakes, so always check another way. Version {version}</footer>
    </>
  )
}
