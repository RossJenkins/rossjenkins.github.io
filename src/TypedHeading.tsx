import { useEffect, useMemo, useState } from 'react'
import { reducedMotion } from './motion'

const START_DELAY = 450
const CHAR_DELAY = 85
// How long the cursor rests after the last character before it goes.
const HOLD_DELAY = 600

function Cursor({ hidden }: { hidden: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`ml-[0.08em] inline-block h-[0.95em] w-[0.14em] translate-y-[0.12em] bg-accent ${
        hidden ? 'invisible' : ''
      }`}
    />
  )
}

// Glues the cursor to the last typed character so it never wraps onto a line by itself.
// The cursor is hidden rather than removed once typing ends, so the line it sits on can't
// rewrap and shift the layout.
function Tail({ chars, count, cursor }: { chars: string[]; count: number; cursor: boolean }) {
  return (
    <>
      {chars.slice(0, Math.max(count - 1, 0)).join('')}
      <span className="whitespace-nowrap">
        {count > 0 && chars[count - 1]}
        <Cursor hidden={!cursor} />
      </span>
    </>
  )
}

/**
 * Types `text` out one character at a time behind a cursor, which rests briefly at the end of
 * the text and then goes (without blinking, so it doesn't read as an input waiting for text).
 * Screen readers get the full text immediately; reduced-motion users get the finished text and
 * never see a cursor.
 */
export default function TypedHeading({ text, className = '' }: { text: string; className?: string }) {
  // Array.from splits by code point, so emoji aren't cut in half mid-type.
  const chars = useMemo(() => Array.from(text), [text])
  // One step per character, plus a last step that removes the cursor once it has rested.
  const end = chars.length + 1
  const [step, setStep] = useState(() => (reducedMotion() ? end : 0))
  const typed = Math.min(step, chars.length)

  useEffect(() => {
    if (step >= end) return
    const delay = step === 0 ? START_DELAY : step === chars.length ? HOLD_DELAY : CHAR_DELAY
    const t = setTimeout(() => setStep((c) => c + 1), delay)
    return () => clearTimeout(t)
  }, [step, end, chars.length])

  return (
    <h1 className={`grid ${className}`}>
      <span className="sr-only">{text}</span>
      {/* Invisible full copy reserves the final size, so nothing below shifts while typing. */}
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        <Tail chars={chars} count={chars.length} cursor={false} />
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        <Tail chars={chars} count={typed} cursor={step < end} />
      </span>
    </h1>
  )
}
