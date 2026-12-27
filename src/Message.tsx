import { Fragment, useState } from 'react'
import type { Sign } from '../shared/types.ts'
import { SERIOUS } from './Results.tsx'

/** Cuts the message at every highlight edge. Where highlights overlap, the shortest one wins. */
function cut(message: string, signs: Sign[]) {
  const edges = [...new Set([0, message.length, ...signs.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b)
  return edges.slice(1).map((end, i) => {
    const start = edges[i]
    const covering = signs.filter((s) => s.start <= start && s.end >= end).sort((a, b) => a.end - a.start - (b.end - b.start))
    return { text: message.slice(start, end), sign: covering[0] as Sign | undefined }
  })
}

export default function Message({ message, signs }: { message: string; signs: Sign[] }) {
  const [open, setOpen] = useState<Sign | null>(null)
  const parts = cut(message, signs)
  const lastOpen = parts.findLastIndex((p) => p.sign && p.sign === open)

  return (
    <div className="message">
      {parts.map(({ text, sign }, i) => (
        <Fragment key={i}>
          {sign ? (
            <mark
              className={sign.severity}
              role="button"
              tabIndex={0}
              aria-expanded={open === sign}
              onClick={() => setOpen(open === sign ? null : sign)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return
                e.preventDefault()
                setOpen(open === sign ? null : sign)
              }}
            >
              {text}
            </mark>
          ) : (
            text
          )}
          {open && i === lastOpen && (
            <span className="note" role="status">
              <strong>{SERIOUS[open.severity]}.</strong> {open.why}
            </span>
          )}
        </Fragment>
      ))}
    </div>
  )
}
