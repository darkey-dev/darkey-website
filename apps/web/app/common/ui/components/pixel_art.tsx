const PALETTE: Record<string, string> = {
  'h': '#FFD5D6',
  'a': '#FF8A8E',
  'b': '#E5484D',
  'c': '#B42A30',
  'd': '#7A161B',
  'k': '#0C0F11',
  '3': '#4A565D',
  '4': '#8B979E',
  '5': '#C9D2D7',
}

/** The Darkey padlock: logo, favicon and small marks. */
export const LOCK = [
  '....5443....',
  '...54..33...',
  '..54....33..',
  '..44....33..',
  '..44....33..',
  'haaaaaaaaabc',
  'abbbbbbbbbcd',
  'abbbbkkbbbcd',
  'abbbbkkbbbcd',
  'abbbbbkbbbcd',
  'abbbbbkbbbcd',
  'abbbbbbbbbcd',
  'cccccccccccd',
]

/** The hero key. */
export const KEY = [
  '..hhaab....................',
  '.haaaabc...................',
  'haaaabbcc..................',
  'haa...bccaaaaaaaaaaaaaaaaab',
  'hab...ccdbbbbbbbbbbbbbbbbbc',
  'abb...ccdcccccccccccccccccd',
  'abbbcccdd......cd.cd...ccd.',
  '.bbccccd.......cd.dd...ccd.',
  '..cccdd........dd......dd..',
]

interface PixelArtProps {
  rows: string[]
  className?: string
}

/** One <rect> per pixel, crisp at any size: the art scales with the box it is given. */
export function PixelArt({ rows, className }: PixelArtProps) {
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {rows.flatMap((row, y) =>
        row
          .split('')
          .flatMap((key, x) =>
            PALETTE[key]
              ? [<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={PALETTE[key]} />]
              : []
          )
      )}
    </svg>
  )
}
