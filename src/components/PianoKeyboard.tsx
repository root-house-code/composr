import { useState } from 'react'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone } from '../theory'
import { useHighlight, noteIsRelated, accentAt } from '../store/highlight'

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

  const { source, noteSemi, chordSemis, chordColor, setNoteHighlight, clearHighlight } = useHighlight()
  const [hoveredKey, setHoveredKey] = useState<{ oct: number; semi: number } | null>(null)

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)

  const OCTAVES = 2
  const startOctave = 4
  const octaveWidth = 7 * KEY_W

  return (
    <div className="overflow-x-auto flex items-center justify-center px-8 h-full"
      style={{ background: '#2A2520' }}>
      <svg width={octaveWidth * OCTAVES + 2} height={KEY_H + 20} className="flex-shrink-0">
        {Array.from({ length: OCTAVES }, (_, oct) => {
          const baseX = oct * octaveWidth
          const octaveNum = startOctave + oct

          return (
            <g key={oct} transform={`translate(${baseX}, 0)`}>
              {WHITE_NOTES.map((semi, wi) => {
                const inScale = scaleSemis.has(semi)
                const isTonic = semi === tonicSemi
                const isFocused = hoveredKey?.oct === oct && hoveredKey?.semi === semi
                const isRelated = !isFocused && noteIsRelated(source, noteSemi, chordSemis, semi)

                return (
                  <g key={semi} className="cursor-default"
                    onMouseEnter={() => { setHoveredKey({ oct, semi }); setNoteHighlight(semi) }}
                    onMouseLeave={() => { setHoveredKey(null); clearHighlight() }}>
                    <rect x={wi * KEY_W} y={0} width={KEY_W - 1} height={KEY_H} rx={2}
                      fill="#F0E8E0"
                      stroke={isFocused ? '#6B47C9' : isRelated ? accentAt(chordColor, 0.6) : '#2A2520'}
                      strokeWidth={isFocused ? 2 : isRelated ? 1 : 1} />
                    {inScale && (
                      <circle
                        cx={wi * KEY_W + KEY_W / 2} cy={KEY_H - 10} r={4}
                        fill={isTonic ? '#6B47C9' : 'none'}
                        stroke={isFocused ? '#6B47C9' : isRelated ? accentAt(chordColor, 0.6) : isTonic ? '#8B70E0' : '#A39B8C'}
                        strokeWidth={isFocused || isTonic ? 1.5 : 1}
                      />
                    )}
                    {wi === 0 && (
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
                const isFocused = hoveredKey?.oct === oct && hoveredKey?.semi === semi
                const isRelated = !isFocused && noteIsRelated(source, noteSemi, chordSemis, semi)

                return (
                  <g key={semi} className="cursor-default"
                    onMouseEnter={() => { setHoveredKey({ oct, semi }); setNoteHighlight(semi) }}
                    onMouseLeave={() => { setHoveredKey(null); clearHighlight() }}>
                    <rect x={x} y={0} width={BLACK_W} height={BLACK_H} rx={2}
                      fill="#1E1916"
                      stroke={isFocused ? '#6B47C9' : isRelated ? accentAt(chordColor, 0.6) : '#1A1714'}
                      strokeWidth={isFocused ? 2 : isRelated ? 1 : 0.5} />
                    {inScale && (
                      <circle
                        cx={x + BLACK_W / 2} cy={BLACK_H - 8} r={3}
                        fill={isTonic ? '#6B47C9' : 'none'}
                        stroke={isFocused ? '#6B47C9' : isRelated ? accentAt(chordColor, 0.6) : isTonic ? '#8B70E0' : '#A39B8C'}
                        strokeWidth={isFocused || isTonic ? 1.5 : 1}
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
