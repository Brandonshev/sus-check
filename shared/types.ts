export const MAX_CHARS = 4000

export type Risk = 'high' | 'medium' | 'none'
export type Severity = 'high' | 'medium' | 'low'

export interface Sign {
  quote: string
  why: string
  severity: Severity
  /** Where the quote sits in the message. */
  start: number
  end: number
}

export interface Result {
  message: string
  risk: Risk
  scamType: string
  signs: Sign[]
  nextSteps: string[]
}
