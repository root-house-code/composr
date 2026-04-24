import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone, semitoneToNote, useFlatsForKey } from '../theory'
import type { NoteName, Chord } from '../types'

const OPEN_STRINGS: NoteName[] = ['E', 'A', 'D', 'G', 'B', 'E'] // low to high
const FRET_COUNT = 15
const FRET_MARKERS = [3, 5, 7, 9, 12, 15]

type Overlay = 'notes' | 'intervals' | 'off'

export default function Fretboard() {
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

  const [overlay, setOverlay] = useState<Overlay>('notes')
  const [showPentatonic, setShowPentatonic] = useState(false)
  const [selectedFrets, setSelectedFrets] = useState<Map<number, number>>(new Map()) // string idx → fret

  // Pentatonic scale semitones
  const pentatonicScale = scaleNotes(key.tonic, key.mode === 'aeolian' ? 'minor-pentatonic' : 'major-pentatonic')
  const pentaSemis = new Set(pentatonicScale.map(n => noteToSemitone(n)))

  function getFretNote(stringIdx: number, fret: number): NoteName {
    const openSemi = noteToSemitone(OPEN_STRINGS[stringIdx])
    return semitoneToNote((openSemi + fret) % 12, useFlatsForKey(key.tonic))
  }

  function getFretSemitone(stringIdx: number, fret: number): number {
    return (noteToSemitone(OPEN_STRINGS[stringIdx]) + fret) % 12
  }

  function getInterval(semi: number): string {
    const intervals = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7']
    return intervals[((semi - tonicSemi) + 12) % 12]
  }

  function toggleFret(stringIdx: number, fret: number) {
    setSelectedFrets(prev => {
      const next = new Map(prev)
      if (next.get(stringIdx) === fret) {
        next.delete(stringIdx)
      } else {
        next.set(stringIdx, fret)
      }
      return next
    })
  }

  function buildChordFromSelection() {
    if (selectedFrets.size < 2) return
    const semis = Array.from(selectedFrets.entries()).map(([str, fret]) => getFretSemitone(str, fret))
    const unique = [...new Set(semis)].sort((a, b) => a - b)
    // Guess root as lowest note
    const rootSemi = unique[0]
    const root = semitoneToNote(rootSemi, useFlatsForKey(key.tonic))
    if (sectionId) {
      const chord: Chord = { id: uuidv4(), root, quality: 'maj', bass: null, durationBeats: song.timeSignature.num }
      addChord(sectionId, chord)
      setSelectedFrets(new Map())
    }
  }


  const cellW = 44, cellH = 24, stringCount = 6

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Controls */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-[#2d3348] flex-shrink-0">
        <div className="flex gap-1">
          {(['notes','intervals','off'] as Overlay[]).map(o => (
            <button
              key={o}
              className={`px-2 py-0.5 rounded text-xs ${overlay === o ? 'bg-indigo-600 text-white' : 'bg-[#1e2433] text-slate-400 hover:text-white'}`}
              onClick={() => setOverlay(o)}
            >{o}</button>
          ))}
        </div>
        <button
          className={`px-2 py-0.5 rounded text-xs ${showPentatonic ? 'bg-indigo-600/40 text-indigo-300 border border-indigo-600/40' : 'bg-[#1e2433] text-slate-400 hover:text-white'}`}
          onClick={() => setShowPentatonic(v => !v)}
        >pentatonic</button>
        {selectedFrets.size > 0 && (
          <button className="px-2 py-0.5 rounded text-xs bg-green-800 text-green-200 hover:bg-green-700 ml-2"
            onClick={buildChordFromSelection}
          >Use chord ({selectedFrets.size} notes)</button>
        )}
      </div>

      {/* Fretboard */}
      <div className="overflow-x-auto overflow-y-hidden flex-1 flex items-center px-4">
        <svg
          width={cellW * (FRET_COUNT + 1) + 30}
          height={cellH * stringCount + 20}
          className="flex-shrink-0"
        >
          {/* Fret markers */}
          {FRET_MARKERS.map(fret => {
            const x = 30 + fret * cellW - cellW / 2
            const isDouble = fret === 12
            return (
              <g key={fret}>
                {isDouble ? (
                  <>
                    <circle cx={x} cy={cellH * stringCount + 10} r={3} fill="#2d3348" />
                    <circle cx={x + 12} cy={cellH * stringCount + 10} r={3} fill="#2d3348" />
                  </>
                ) : (
                  <circle cx={x + 6} cy={cellH * stringCount + 10} r={3} fill="#2d3348" />
                )}
              </g>
            )
          })}

          {/* Nut */}
          <rect x={30} y={0} width={4} height={cellH * stringCount} fill="#4b5563" rx={1} />

          {/* Fret lines */}
          {Array.from({ length: FRET_COUNT }, (_, f) => (
            <line key={f} x1={30 + (f + 1) * cellW} y1={0} x2={30 + (f + 1) * cellW} y2={cellH * stringCount} stroke="#2d3348" strokeWidth={1} />
          ))}

          {/* String lines */}
          {Array.from({ length: stringCount }, (_, s) => (
            <line key={s} x1={28} y1={s * cellH + cellH / 2} x2={30 + FRET_COUNT * cellW} y2={s * cellH + cellH / 2}
              stroke="#374151" strokeWidth={s < 3 ? 2 : 1} />
          ))}

          {/* Open string labels */}
          {OPEN_STRINGS.map((note, s) => (
            <text key={s} x={22} y={s * cellH + cellH / 2 + 4} textAnchor="middle" fontSize={9} fill="#64748b">
              {note}
            </text>
          ))}

          {/* Note dots */}
          {OPEN_STRINGS.map((_, stringIdx) =>
            Array.from({ length: FRET_COUNT + 1 }, (_, fret) => {
              const semi = getFretSemitone(stringIdx, fret)
              const inScale = scaleSemis.has(semi)
              const isTonic = semi === tonicSemi
              const isPenta = pentaSemis.has(semi)
              const isSelected = selectedFrets.get(stringIdx) === fret

              if (!inScale && !isSelected) return null

              const cx = fret === 0 ? 15 : 30 + fret * cellW - cellW / 2
              const cy = stringIdx * cellH + cellH / 2
              const r = isTonic ? 10 : 8

              const fill = isSelected ? '#10b981'
                : isTonic ? '#4f46e5'
                : showPentatonic && isPenta ? '#7c3aed'
                : '#1e3a5f'
              const stroke = isSelected ? '#34d399' : isTonic ? '#818cf8' : '#2563eb'

              const label = overlay === 'off' ? null
                : overlay === 'intervals' ? getInterval(semi)
                : getFretNote(stringIdx, fret)

              return (
                <g key={`${stringIdx}-${fret}`} className="cursor-pointer" onClick={() => toggleFret(stringIdx, fret)}>
                  <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={1} />
                  {label && (
                    <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize={7.5} fill={isTonic ? '#c7d2fe' : '#93c5fd'} className="pointer-events-none select-none">
                      {label}
                    </text>
                  )}
                </g>
              )
            })
          )}
        </svg>
      </div>
    </div>
  )
}
