interface Props {
  semitones: number[]
}

const KW = 7
const KH = 22
const BW = 5
const BH = 14

const WHITE_NOTES = [0, 2, 4, 5, 7, 9, 11]
const BLACK_NOTES = [1, 3, 6, 8, 10]
const BLACK_X: Record<number, number> = { 1: 4, 3: 11, 6: 25, 8: 32, 10: 39 }

const OCT_W = 7 * KW
export const PIANO_DIAGRAM_W = OCT_W + 1

export default function PianoDiagram({ semitones }: Props) {
  const semiSet = new Set(semitones.map(s => s % 12))

  return (
    <svg width={PIANO_DIAGRAM_W} height={KH + 1} className="flex-shrink-0">
      {WHITE_NOTES.map((semi, wi) => {
        const lit = semiSet.has(semi)
        return (
          <rect key={semi}
            x={wi * KW} y={0} width={KW - 0.5} height={KH} rx={1}
            fill={lit ? '#6B47C9' : '#F0E8E0'}
            stroke="#2A2520" strokeWidth={0.5}
          />
        )
      })}
      {BLACK_NOTES.map(semi => {
        const lit = semiSet.has(semi)
        return (
          <rect key={semi}
            x={BLACK_X[semi]} y={0} width={BW} height={BH} rx={1}
            fill={lit ? '#8B70E0' : '#1E1916'}
            stroke="#1A1714" strokeWidth={0.5}
          />
        )
      })}
    </svg>
  )
}
