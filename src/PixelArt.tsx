import type { CSSProperties, SVGProps } from 'react'
import { COVER_LEVELS } from './covers'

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
 * A square of shaded "pixels" (from src/covers.ts, or any square list of shade levels), drawn
 * as one SVG path per shade so it stays a handful of DOM nodes however fine the grid. Cells
 * store brightness: dark mode paints bright pixels strongest, and light mode flips that, so the
 * art reads the same way round on either background.
 */
export default function PixelArt({ cells, ...svg }: { cells: number[] } & SVGProps<SVGSVGElement>) {
  const size = Math.round(Math.sqrt(cells.length))
  const top = COVER_LEVELS - 1

  // Each horizontal run of same-shade cells becomes one rectangle, which keeps the path data
  // small for fine grids: for the 128x128 avatar it's ~29k characters instead of ~234k.
  const paths = Array.from({ length: COVER_LEVELS }, () => '')
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; ) {
      const level = cells[y * size + x]
      let run = 1
      while (x + run < size && cells[y * size + x + run] === level) run++
      paths[level] += `M${x} ${y}h${run}v1h-${run}z`
      x += run
    }
  }

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" {...svg}>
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

/** Turns a grid string from src/covers.ts into shade levels. */
export const toCells = (grid: string) => Array.from(grid, Number)
