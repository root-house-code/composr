import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone, semitoneToNote, useFlatsForKey } from '../theory'

const WHITE_NOTES: number[] = [0, 2, 4, 5, 7, 9, 11]  // C D E F G A B (semitones)
const BLACK_NOTES: number[] = [1, 3, 6, 8, 10]         // C# D# F# G# A#

const KEY_W = 24, KEY_H = 80, BLACK_W = 16, BLACK_H = 50

// Returns x offset of black key relative to white key group start
const BLACK_X_OFFSET: Record<number, number> = { 1: 15, 3: 39, 6: 87, 8: 111, 10: 135 }

export default function PianoKeyboard() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)

  const [selectedSemis, setSelectedSemis] = useState<Set<number>>(new Set())

  const OCTAVES = 3
  const startOctave = 3

  function toggleNote(semi: number) {
    setSelectedSemis(prev => {
      const next = new Set(prev)
      if (next.has(semi)) next.delete(semi)
      else next.add(semi)
      return next
    })
  }

  function useSelectedChord() {
    if (selectedSemis.size < 2 || !sectionId) return
    const semis = [...selectedSemis].sort((a, b) => a - b)
    const rootSemi = semis[0] % 12
    const root = semitoneToNote(rootSemi, useFlatsForKey(key.tonic))
    addChord(sectionId, { id: uuidv4(), root, quality: 'maj', bass: null, durationBeats: song.timeSignature.num })
    setSelectedSemis(new Set())
  }

  const octaveWidth = 7 * KEY_W  // 7 white keys per octave

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-[#2d3348] flex-shrink-0">
        <span className="text-xs text-slate-500">{key.tonic} {key.mode.replace('-', ' ')}</span>
        {selectedSemis.size > 0 && (
          <button
            className="px-2 py-0.5 rounded text-xs bg-green-800 text-green-200 hover:bg-green-700"
            onClick={useSelectedChord}
          >Add chord ({selectedSemis.size} notes)</button>
        )}
        {selectedSemis.size > 0 && (
          <button className="text-xs text-slate-500 hover:text-slate-300" onClick={() => setSelectedSemis(new Set())}>
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-x-auto flex items-center px-4">
        <svg width={octaveWidth * OCTAVES + 2} height={KEY_H + 20} className="flex-shrink-0">
          {Array.from({ length: OCTAVES }, (_, oct) => {
            const baseX = oct * octaveWidth
            const octaveNum = startOctave + oct
            const baseMidi = (octaveNum + 1) * 12

            return (
              <g key={oct} transform={`translate(${baseX}, 0)`}>
                {/* White keys */}
                {WHITE_NOTES.map((semi, wi) => {
                  const noteSemi = semi
                  const midi = baseMidi + semi
                  const inScale = scaleSemis.has(noteSemi)
                  const isTonic = noteSemi === tonicSemi
                  const isSelected = selectedSemis.has(midi)

                  const fill = isSelected ? '#10b981'
                    : isTonic ? '#818cf8'
                    : inScale ? '#3b4a6b'
                    : '#1e2433'
                  return (
                    <g key={semi} className="cursor-pointer" onClick={() => toggleNote(midi)}>
                      <rect x={wi * KEY_W} y={0} width={KEY_W - 1} height={KEY_H} rx={2}
                        fill={fill} stroke="#0d1117" strokeWidth={1} />
                      {inScale && (
                        <circle cx={wi * KEY_W + KEY_W / 2} cy={KEY_H - 10} r={4}
                          fill={isTonic ? '#4f46e5' : '#2563eb'} />
                      )}
                      {oct === 0 && wi === 0 && (
                        <text x={wi * KEY_W + KEY_W / 2} y={KEY_H + 14} textAnchor="middle" fontSize={9} fill="#4b5563">
                          C{octaveNum}
                        </text>
                      )}
                    </g>
                  )
                })}

                {/* Black keys */}
                {BLACK_NOTES.map(semi => {
                  const x = BLACK_X_OFFSET[semi]
                  const midi = baseMidi + semi
                  const inScale = scaleSemis.has(semi)
                  const isTonic = semi === tonicSemi
                  const isSelected = selectedSemis.has(midi)

                  const fill = isSelected ? '#10b981'
                    : isTonic ? '#4f46e5'
                    : inScale ? '#1e3a5f'
                    : '#111827'

                  return (
                    <g key={semi} className="cursor-pointer" onClick={() => toggleNote(midi)}>
                      <rect x={x} y={0} width={BLACK_W} height={BLACK_H} rx={2}
                        fill={fill} stroke="#0d1117" strokeWidth={1} />
                      {inScale && (
                        <circle cx={x + BLACK_W / 2} cy={BLACK_H - 8} r={3}
                          fill={isTonic ? '#818cf8' : '#3b82f6'} />
                      )}
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
