export const MAX_CHARS = 4000
export const MAX_IMAGE_BYTES = 3_000_000

export type Risk = 'high' | 'medium' | 'none'
export type Severity = 'high' | 'medium' | 'low'

export interface Sign {
  quote: string
  why: string
  severity: Severity
  /** Where the quote sits in the message. */
  start: number
  end: number
  /** Set when plain code found it, not the AI. */
  source?: 'link'
}

export interface Result {
  message: string
  risk: Risk
  scamType: string
  signs: Sign[]
  nextSteps: string[]
}
