import type { GuitarFrets } from '../theory/voicings'

interface Props {
  frets: GuitarFrets
}

const STR = 8
const FRT = 9
const ML = 12
const MT = 13
const NUM_SHOWN = 4
const DOT_R = 3.2
export const GUITAR_DIAGRAM_W = ML + 5 * STR + 8
const SVG_H = MT + NUM_SHOWN * FRT + 6

export default function GuitarDiagram({ frets }: Props) {
  const arr = [...frets]
  const playedFrets = arr.filter(f => f > 0)

  if (playedFrets.length === 0) {
    return <div style={{ width: GUITAR_DIAGRAM_W, height: SVG_H }} className="flex-shrink-0" />
  }

  const minFret = Math.min(...playedFrets)
  const startFret = minFret <= 4 ? 1 : minFret
  const showNut = startFret === 1

  const barreStrings = arr.map((f, i) => (f === minFret && minFret > 0 ? i : -1)).filter(i => i >= 0)
  const isBarre = barreStrings.length >= 2

  function strX(si: number) { return ML + si * STR }
  function noteY(fret: number) { return MT + (fret - startFret + 0.5) * FRT }

  return (
    <svg width={GUITAR_DIAGRAM_W} height={SVG_H} className="flex-shrink-0">
      {arr.map((f, si) => {
        const x = strX(si)
        if (f === -1) return <text key={si} x={x} y={MT - 3} textAnchor="middle" fontSize={6.5} fill="#6B6357">✕</text>
        if (f === 0)  return <text key={si} x={x} y={MT - 3} textAnchor="middle" fontSize={7} fill="#A39B8C">○</text>
        return null
      })}

      {showNut ? (
        <rect x={ML} y={MT} width={5 * STR} height={2.5} rx={0.5} fill="#A39B8C" />
      ) : (
        <text x={ML - 3} y={MT + FRT * 0.6} textAnchor="end" fontSize={7.5} fill="#6B6357">{startFret}</text>
      )}

      {Array.from({ length: NUM_SHOWN + 1 }, (_, fi) => (
        <line key={fi} x1={ML} y1={MT + fi * FRT} x2={ML + 5 * STR} y2={MT + fi * FRT}
          stroke="#3A332C" strokeWidth={0.8} />
      ))}

      {Array.from({ length: 6 }, (_, si) => (
        <line key={si} x1={strX(si)} y1={MT} x2={strX(si)} y2={MT + NUM_SHOWN * FRT}
          stroke="#3A332C" strokeWidth={si < 3 ? 1.5 : 1} />
      ))}

      {isBarre && (
        <rect
          x={strX(barreStrings[0]) - DOT_R}
          y={noteY(minFret) - DOT_R}
          width={strX(barreStrings[barreStrings.length - 1]) - strX(barreStrings[0]) + DOT_R * 2}
          height={DOT_R * 2}
          rx={DOT_R}
          fill="#6B47C9"
        />
      )}

      {arr.map((f, si) => {
        if (f <= 0) return null
        const row = f - startFret
        if (row < 0 || row >= NUM_SHOWN) return null
        if (isBarre && f === minFret) return null
        return <circle key={si} cx={strX(si)} cy={noteY(f)} r={DOT_R} fill="#6B47C9" />
      })}
    </svg>
  )
}
