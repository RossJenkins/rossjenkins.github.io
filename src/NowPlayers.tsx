import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { COVER_LEVELS, covers } from './covers'
import { now, type NowItem, type NowPlayer } from './data'

// The bar is shorter in a narrow carousel so the times/labels either side stay on one line.
// Breakpoints here are container queries (@md, @xl) on the carousel's own width, not the
// viewport's: the About column is narrower at the md breakpoint than just below it.
const BAR_CELLS = 16
const BAR_CELLS_SM = 10
// Items without a real cover (see scripts/build-covers.mjs) get a generated pattern this size.
const PATTERN_CELLS = 8

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pad = (n: number) => String(n).padStart(2, '0')

/** Deterministic placeholder art: a noisy diagonal gradient, so each item gets its own pattern. */
function pattern(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const cells: number[] = []
  for (let y = 0; y < PATTERN_CELLS; y++) {
    for (let x = 0; x < PATTERN_CELLS; x++) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0
      const base = ((x + y) / (2 * (PATTERN_CELLS - 1))) * (COVER_LEVELS - 1)
      const shade = Math.round(base + ((h % 3) - 1) * 0.8)
      cells.push(Math.min(COVER_LEVELS - 1, Math.max(0, shade)))
    }
  }
  return cells
}

// How each shade is painted, from 0 (background shows through) to 4 (strongest). The top step
// switches from accent to ink, which gives the art a real highlight in dark mode and a real
// shadow in light mode.
const SHADE_PAINT = [
  { fill: 'var(--accent)', opacity: 0 },
  { fill: 'var(--accent)', opacity: 0.35 },
  { fill: 'var(--accent)', opacity: 0.7 },
  { fill: 'var(--accent)', opacity: 1 },
  { fill: 'var(--ink)', opacity: 1 },
]

/**
 * A square of shaded "pixels", one SVG path per shade level so it stays a handful of DOM nodes
 * however fine the grid. Covers store brightness: dark mode paints bright pixels strongest, and
 * light mode flips that, so the art reads the same way round on either background.
 */
function Cover({ item }: { item: NowItem }) {
  const real = item.cover ? covers[item.cover] : undefined
  const cells = real ? Array.from(real, Number) : pattern(item.title)
  const size = Math.round(Math.sqrt(cells.length))
  const top = COVER_LEVELS - 1

  const paths = Array.from({ length: COVER_LEVELS }, () => '')
  cells.forEach((level, i) => {
    paths[level] += `M${i % size} ${Math.floor(i / size)}h1v1h-1z`
  })

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-20 shrink-0 border border-line p-[3px]"
    >
      {paths.map((d, level) => {
        if (!d) return null
        const dark = SHADE_PAINT[level]
        const light = SHADE_PAINT[top - level]
        const vars = { '--df': dark.fill, '--do': dark.opacity, '--lf': light.fill, '--lo': light.opacity }
        return (
          <path
            key={level}
            d={d}
            style={vars as CSSProperties}
            className="fill-(--lf) [fill-opacity:var(--lo)] dark:fill-(--df) dark:[fill-opacity:var(--do)]"
          />
        )
      })}
    </svg>
  )
}

function Bar({ cells, value, className }: { cells: number; value: number; className: string }) {
  const filled = Math.round(Math.min(1, Math.max(0, value)) * cells)
  return (
    <span aria-hidden="true" className={className}>
      <span className="text-accent">{'█'.repeat(filled)}</span>
      <span className="text-line">{'░'.repeat(cells - filled)}</span>
    </span>
  )
}

/** Makes a meter scrubbable: the bar becomes a slider over 0..max (in seconds). */
type Seek = {
  max: number
  value: number
  label: string
  valueText: string
  onChange: (value: number) => void
  /** True while the pointer is down on the bar, so the playhead can pause during a drag. */
  onScrub: (scrubbing: boolean) => void
}

function Meter({ label, meter, seek }: { label: string; meter: NonNullable<NowItem['meter']>; seek?: Seek }) {
  const valueText = [meter.left, meter.right].filter(Boolean).join(' of ') || undefined
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-sm">
      {label && <span className="text-muted">{label}</span>}
      {meter.left && <span className="text-muted">{meter.left}</span>}
      <span
        {...(seek
          ? {}
          : {
              role: 'meter',
              'aria-label': label || 'position',
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': Math.round(meter.value * 100),
              'aria-valuetext': valueText,
            })}
        className="whitespace-pre"
      >
        <span aria-hidden="true" className="text-muted">
          [
        </span>
        {/* The cells, with an invisible native range input stretched over them when scrubbable:
            it brings click, drag, touch and keyboard (arrows, Home/End) for free. */}
        <span className="relative mx-1 inline-block rounded-xs outline-offset-1 outline-muted has-[:focus-visible]:outline-2">
          <Bar cells={BAR_CELLS_SM} value={meter.value} className="@md:hidden" />
          <Bar cells={BAR_CELLS} value={meter.value} className="hidden @md:inline" />
          {seek && (
            <input
              type="range"
              min={0}
              max={seek.max}
              step={1}
              value={seek.value}
              aria-label={seek.label}
              aria-valuetext={seek.valueText}
              onChange={(e) => seek.onChange(Number(e.target.value))}
              onPointerDown={() => seek.onScrub(true)}
              onPointerUp={() => seek.onScrub(false)}
              onPointerCancel={() => seek.onScrub(false)}
              onBlur={() => seek.onScrub(false)}
              // A 1px thumb so the value maps linearly onto the full width of the cells;
              // touch-none stops the carousel swiping while you scrub on a touch screen.
              className="absolute inset-0 h-full w-full cursor-pointer touch-none appearance-none opacity-0 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
            />
          )}
        </span>
        <span aria-hidden="true" className="text-muted">
          ]
        </span>
      </span>
      {meter.right && <span className="text-muted">{meter.right}</span>}
    </p>
  )
}

// Three little bars bouncing next to the "listening" title, while that slide is on screen.
function Equaliser({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="ml-2 inline-flex h-3 items-end gap-0.5">
      {[0, 180, 360].map((d) => (
        <span
          key={d}
          className={`h-full w-1 origin-bottom bg-accent ${active ? 'motion-safe:animate-eq' : 'scale-y-50'}`}
          style={{ animationDelay: `-${d}ms` }}
        />
      ))}
    </span>
  )
}

const buttonClass =
  'cursor-pointer px-1 text-muted hover:bg-band hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted'

const toSeconds = (t: string) => {
  const [m, sec] = t.split(':').map(Number)
  return m * 60 + sec
}
const toTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Player({ player, index, active }: { player: NowPlayer; index: number; active: boolean }) {
  const [i, setI] = useState(0)
  const item = player.items[i]
  const count = player.items.length
  const length = item.duration ? toSeconds(item.duration) : 0

  // Playhead for items with a duration. The first track starts at a random point, as if it was
  // already playing when you arrived; later tracks start from 0:00.
  const [elapsed, setElapsed] = useState(() => (length ? Math.floor(Math.random() * length) : 0))
  // Only announce changes the visitor made: an automatic "next track" every few minutes would
  // interrupt a screen reader user who's elsewhere on the page.
  const [announce, setAnnounce] = useState(false)

  const go = (d: number, byUser: boolean) => {
    setI((n) => (n + d + count) % count)
    setElapsed(0)
    setAnnounce(byUser)
  }
  const step = (d: number) => go(d, true)

  // Paused while the visitor drags the playhead, so it doesn't creep away from under them.
  const scrubbing = useRef(false)

  useEffect(() => {
    if (!length) return
    const t = setInterval(() => {
      if (!scrubbing.current) setElapsed((e) => e + 1)
    }, 1000)
    return () => clearInterval(t)
  }, [i, length])

  // When the track ends, move on to the next one (looping round), like a playlist.
  useEffect(() => {
    if (length && elapsed >= length && !scrubbing.current) go(1, false)
  })

  const meter = length
    ? { value: Math.min(elapsed, length) / length, left: toTime(Math.min(elapsed, length)), right: item.duration }
    : item.meter

  return (
    <div
      id={`now-${player.id}`}
      role="group"
      aria-roledescription="slide"
      aria-label={`${player.label}, ${index + 1} of ${now.length}`}
      inert={!active}
      className="w-full shrink-0 snap-start px-4 pt-6 pb-4 sm:px-5"
    >
      {/* Box-drawn panel with its title set into the top border. */}
      <div className="relative border border-line px-4 pt-6 pb-4 sm:px-5">
        <h3 className="absolute -top-[0.8em] left-3 flex items-center bg-paper px-2 text-base font-normal">
          <span aria-hidden="true" className="mr-2 text-accent">
            {player.icon}
          </span>
          <span className="text-ink">{player.label}</span>
          {player.id === 'listening' && <Equaliser active={active} />}
        </h3>
        <span aria-hidden="true" className="absolute -top-[0.8em] right-3 bg-paper px-2 text-sm leading-6 text-muted">
          {pad(i + 1)}/{pad(count)}
        </span>

        {/* Keyed on the item so each change wipes in fresh, like a redraw. The live region
            stays mounted around it so screen readers announce the new item. */}
        <div aria-live={announce ? 'polite' : 'off'}>
        <div key={i} className="flex gap-4 motion-safe:animate-wipe sm:gap-5">
          <Cover item={item} />
          <div className="min-w-0">
            <p className="line-clamp-2 font-semibold leading-6 text-ink">{item.title}</p>
            <p className="truncate text-muted">{item.subtitle}</p>
            {item.detail && <p className="truncate text-sm text-muted">{item.detail}</p>}
          </div>
        </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {meter && (
            <Meter
              label={player.meterLabel}
              meter={meter}
              seek={
                length
                  ? {
                      max: length,
                      value: Math.min(elapsed, length),
                      label: `${item.title} playback position`,
                      valueText: `${toTime(Math.min(elapsed, length))} of ${item.duration}`,
                      onChange: setElapsed,
                      onScrub: (on) => {
                        scrubbing.current = on
                      },
                    }
                  : undefined
              }
            />
          )}
          {item.notes && item.notes.length > 0 && (
            <p className="text-sm">
              <span className="text-muted">tasting notes:</span> {item.notes.join(' · ')}
            </p>
          )}
          <div className="ml-auto flex items-center gap-2 text-sm">
            <button type="button" className={buttonClass} onClick={() => step(-1)} disabled={count < 2}>
              <span aria-hidden="true">[|◀]</span>
              <span className="sr-only">Previous {player.label} item</span>
            </button>
            <button type="button" className={buttonClass} onClick={() => step(1)} disabled={count < 2}>
              <span aria-hidden="true">[▶|]</span>
              <span className="sr-only">Next {player.label} item</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function useClock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' }).format(
      new Date(),
    )
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 15_000)
    return () => clearInterval(t)
  }, [])
  return time
}

/**
 * A terminal window holding one TUI "player" per slide (playing / listening / drinking).
 * Swipe or scroll the track on touch; the tmux-style status bar switches slides everywhere.
 */
export default function NowPlayers() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const time = useClock()

  // Slide a tab click is scrolling to. While set, scroll events are ignored, so a jump from
  // slide 0 to 2 doesn't briefly mark slide 1 active as it passes through it (which flickered
  // the tabs and toggled `inert` on the slides).
  const targetRef = useRef<number | null>(null)

  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    if (targetRef.current !== null) {
      if (Math.abs(el.scrollLeft - targetRef.current * el.clientWidth) > 1) return
      targetRef.current = null
    }
    setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  // If a swipe interrupts a tab-triggered scroll, the target is never reached; once scrolling
  // settles, drop it and sync to wherever the track actually stopped.
  const onScrollEnd = () => {
    targetRef.current = null
    onScroll()
  }

  const go = (n: number) => {
    const el = trackRef.current
    if (!el) return
    targetRef.current = n
    setActive(n)
    el.scrollTo({ left: n * el.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="What I'm into right now"
      className="@container mt-10 overflow-hidden rounded-lg border border-line bg-paper font-mono text-base leading-7"
    >
      <div className="flex items-center gap-4 border-b border-line bg-band/40 px-4 py-2">
        <span aria-hidden="true" className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-3 rounded-full border border-line" />
          ))}
        </span>
        <span className="text-sm text-muted">~/now</span>
      </div>

      <div
        ref={trackRef}
        onScroll={onScroll}
        onScrollEnd={onScrollEnd}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {now.map((p, i) => (
          <Player key={p.id} player={p} index={i} active={i === active} />
        ))}
      </div>

      {/* tmux-style status line: session name, window list, clock. */}
      <div className="flex items-center justify-between gap-4 bg-accent px-3 text-sm leading-7 text-paper">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="hidden @xl:inline">
            [now]
          </span>
          <ul className="flex gap-1">
            {now.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-controls={`now-${p.id}`}
                  aria-current={i === active}
                  onClick={() => go(i)}
                  className={`cursor-pointer px-1.5 focus-visible:outline-paper ${
                    i === active ? 'bg-paper text-accent' : 'hover:bg-paper/20'
                  }`}
                >
                  {i}:
                  {/* A narrow carousel gets the icon only, so all three tabs and the clock fit on one line. */}
                  <span aria-hidden="true" className="@md:hidden">
                    {p.icon}
                  </span>
                  <span className="sr-only @md:not-sr-only">{p.label}</span>
                  <span aria-hidden="true">{i === active ? '*' : ' '}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <span className="shrink-0 whitespace-nowrap" aria-label={`Belfast time ${time}`}>
          <span aria-hidden="true" className="hidden @xl:inline">
            belfast{' '}
          </span>
          {time}
        </span>
      </div>
    </section>
  )
}
