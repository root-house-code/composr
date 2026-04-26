import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone } from '../theory'
import { useHighlight } from '../store/highlight'

const WHITE_NOTES: number[] = [0, 2, 4, 5, 7, 9, 11]
const BLACK_NOTES: number[] = [1, 3, 6, 8, 10]
const KEY_W = 24, KEY_H = 80, BLACK_W = 16, BLACK_H = 50
const BLACK_X_OFFSET: Record<number, number> = { 1: 15, 3: 39, 6: 87, 8: 111, 10: 135 }

export default function PianoKeyboard() {
  const { song, focusedSectionId, sectionKey } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
  })))

  const { semis: hlSemis, setHighlight, clearHighlight } = useHighlight()

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)

  const OCTAVES = 1
  const startOctave = 4
  const octaveWidth = 7 * KEY_W

  return (
    <div className="overflow-x-auto flex items-center justify-center px-4 py-2"
      style={{ borderTop: '1px solid #3A332C' }}>
      <svg width={octaveWidth * OCTAVES + 2} height={KEY_H + 20} className="flex-shrink-0">
        {Array.from({ length: OCTAVES }, (_, oct) => {
          const baseX = oct * octaveWidth
          const octaveNum = startOctave + oct

          return (
            <g key={oct} transform={`translate(${baseX}, 0)`}>
              {WHITE_NOTES.map((semi, wi) => {
                const inScale = scaleSemis.has(semi)
                const isTonic = semi === tonicSemi
                const isHlit = hlSemis ? hlSemis.includes(semi) : false

                return (
                  <g key={semi} className="cursor-default"
                    onMouseEnter={() => setHighlight([semi], semi)}
                    onMouseLeave={clearHighlight}>
                    {/* Key — always warm white; border glows purple on hover */}
                    <rect x={wi * KEY_W} y={0} width={KEY_W - 1} height={KEY_H} rx={2}
                      fill="#F0E8E0"
                      stroke={isHlit ? '#6B47C9' : '#2A2520'}
                      strokeWidth={isHlit ? 1.5 : 1} />
                    {/* Scale indicator — hollow circle for scale tones, filled purple for tonic */}
                    {inScale && (
                      <circle
                        cx={wi * KEY_W + KEY_W / 2} cy={KEY_H - 10} r={4}
                        fill={isTonic ? '#6B47C9' : 'none'}
                        stroke={isHlit ? '#6B47C9' : isTonic ? '#8B70E0' : '#A39B8C'}
                        strokeWidth={isHlit || isTonic ? 1.5 : 1}
                      />
                    )}
                    {oct === 0 && wi === 0 && (
                      <text x={wi * KEY_W + KEY_W / 2} y={KEY_H + 14} textAnchor="middle"
                        fontSize={9} fill="rgba(255,255,255,0.3)">C{octaveNum}</text>
                    )}
                  </g>
                )
              })}

              {BLACK_NOTES.map(semi => {
                const x = BLACK_X_OFFSET[semi]
                const inScale = scaleSemis.has(semi)
                const isTonic = semi === tonicSemi
                const isHlit = hlSemis ? hlSemis.includes(semi) : false

                return (
                  <g key={semi} className="cursor-default"
                    onMouseEnter={() => setHighlight([semi], semi)}
                    onMouseLeave={clearHighlight}>
                    <rect x={x} y={0} width={BLACK_W} height={BLACK_H} rx={2}
                      fill="#1E1916"
                      stroke={isHlit ? '#6B47C9' : '#1A1714'}
                      strokeWidth={isHlit ? 1.5 : 0.5} />
                    {inScale && (
                      <circle
                        cx={x + BLACK_W / 2} cy={BLACK_H - 8} r={3}
                        fill={isTonic ? '#6B47C9' : 'none'}
                        stroke={isHlit ? '#6B47C9' : isTonic ? '#8B70E0' : '#A39B8C'}
                        strokeWidth={isHlit || isTonic ? 1.5 : 1}
                      />
                    )}
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
