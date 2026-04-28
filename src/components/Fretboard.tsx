import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone, semitoneToNote, useFlatsForKey } from '../theory'
import { useHighlight, noteIsRelated, accentAt } from '../store/highlight'
import Tooltip from './Tooltip'
import type { NoteName, Chord } from '../types'

const OPEN_STRINGS: NoteName[] = ['E', 'A', 'D', 'G', 'B', 'E']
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

  const { source, noteSemi, chordSemis, chordColor, setNoteHighlight, clearHighlight } = useHighlight()
  const [hoveredPos, setHoveredPos] = useState<{ si: number; f: number } | null>(null)

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)

  const [overlay, setOverlay] = useState<Overlay>('notes')
  const [showPentatonic, setShowPentatonic] = useState(false)
  const [selectedFrets, setSelectedFrets] = useState<Map<number, number>>(new Map())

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
      if (next.get(stringIdx) === fret) next.delete(stringIdx)
      else next.set(stringIdx, fret)
      return next
    })
  }

  function buildChordFromSelection() {
    if (selectedFrets.size < 2) return
    const semis = Array.from(selectedFrets.entries()).map(([str, fret]) => getFretSemitone(str, fret))
    const unique = [...new Set(semis)].sort((a, b) => a - b)
    const rootSemi = unique[0]
    const root = semitoneToNote(rootSemi, useFlatsForKey(key.tonic))
    if (sectionId) {
      const chord: Chord = { id: uuidv4(), root, quality: 'maj', bass: null, durationBeats: song.timeSignature.num }
      addChord(sectionId, chord)
      setSelectedFrets(new Map())
    }
  }

  const cellW = 44, cellH = 24, stringCount = 6

  const OVERLAY_TIPS: Record<Overlay, string> = {
    notes: 'Show note names at each scale position',
    intervals: 'Show scale degrees: 1=root, ♭3=minor 3rd, 5=fifth, etc.',
    off: 'Hide note labels — show dot positions only',
  }

  const btnBase: React.CSSProperties = {
    background: 'transparent',
    border: '1px solid #3A332C',
    borderRadius: 4,
    fontSize: 11,
    padding: '2px 8px',
    cursor: 'pointer',
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: '#2A2520' }}>
      <div className="flex items-center gap-2 px-2 py-1 flex-shrink-0"
        style={{ borderBottom: '1px solid #3A332C' }}>
        <div className="flex gap-1">
          {(['notes','intervals','off'] as Overlay[]).map(o => (
            <Tooltip key={o} tip={OVERLAY_TIPS[o]}>
              <button
                style={{
                  ...btnBase,
                  background: overlay === o ? '#221E1A' : 'transparent',
                  borderColor: overlay === o ? '#6B47C9' : '#3A332C',
                  color: overlay === o ? '#E8E2D6' : '#6B6357',
                }}
                onClick={() => setOverlay(o)}>{o}</button>
            </Tooltip>
          ))}
        </div>
        <Tooltip tip="Highlight 5-note pentatonic subset — the backbone of blues and rock soloing">
          <button
            style={{
              ...btnBase,
              background: showPentatonic ? 'rgba(107,71,201,0.15)' : 'transparent',
              borderColor: showPentatonic ? '#6B47C9' : '#3A332C',
              color: showPentatonic ? '#A39B8C' : '#6B6357',
            }}
            onClick={() => setShowPentatonic(v => !v)}>pentatonic</button>
        </Tooltip>
        {selectedFrets.size > 0 && (
          <button
            style={{ ...btnBase, background: 'rgba(107,71,201,0.15)', borderColor: '#6B47C9', color: '#E8E2D6', marginLeft: 8 }}
            onClick={buildChordFromSelection}>Use chord ({selectedFrets.size} notes)</button>
        )}
      </div>

      <div className="overflow-x-auto overflow-y-hidden flex-1 flex items-start px-2 pt-1">
        <svg width={cellW * (FRET_COUNT + 1) + 30} height={cellH * stringCount + 20} className="flex-shrink-0">
          {/* Position inlay markers */}
          {FRET_MARKERS.map(fret => {
            const x = 30 + fret * cellW - cellW / 2
            const isDouble = fret === 12
            return (
              <g key={fret}>
                {isDouble ? (
                  <>
                    <circle cx={x} cy={cellH * stringCount + 10} r={3} fill="#6B6357" />
                    <circle cx={x + 12} cy={cellH * stringCount + 10} r={3} fill="#6B6357" />
                  </>
                ) : (
                  <circle cx={x + 6} cy={cellH * stringCount + 10} r={3} fill="#6B6357" />
                )}
              </g>
            )
          })}

          {/* Nut */}
          <rect x={30} y={0} width={4} height={cellH * stringCount} fill="#A39B8C" rx={1} />

          {/* Frets */}
          {Array.from({ length: FRET_COUNT }, (_, f) => (
            <line key={f} x1={30 + (f + 1) * cellW} y1={0} x2={30 + (f + 1) * cellW} y2={cellH * stringCount}
              stroke="#3A332C" strokeWidth={1} />
          ))}

          {/* Strings */}
          {Array.from({ length: stringCount }, (_, s) => (
            <line key={s} x1={28} y1={s * cellH + cellH / 2} x2={30 + FRET_COUNT * cellW} y2={s * cellH + cellH / 2}
              stroke="#3A332C" strokeWidth={s < 3 ? 1.5 : 1} />
          ))}

          {/* Scale tone notes */}
          {OPEN_STRINGS.map((_, stringIdx) =>
            Array.from({ length: FRET_COUNT + 1 }, (_, fret) => {
              const semi = getFretSemitone(stringIdx, fret)
              const inScale = scaleSemis.has(semi)
              const isTonic = semi === tonicSemi
              const isPenta = pentaSemis.has(semi)
              const isSelected = selectedFrets.get(stringIdx) === fret
              const isFocused = hoveredPos?.si === stringIdx && hoveredPos?.f === fret
              const isRelated = !isFocused && noteIsRelated(source, noteSemi, chordSemis, semi)

              if (!inScale && !isSelected && fret !== 0) return null

              const cx = fret === 0 ? 22 : 30 + fret * cellW - cellW / 2
              const cy = stringIdx * cellH + cellH / 2
              const r = isTonic ? 10 : 8
              const isOOSLabel = fret === 0 && !inScale && !isSelected

              const fill = isSelected ? '#16a34a'
                : isTonic ? '#6B47C9'
                : 'none'

              const stroke = isSelected ? '#4ade80'
                : isFocused ? '#8B70E0'
                : isRelated ? chordColor
                : (showPentatonic && isPenta && !isTonic) ? '#6B47C9'
                : isTonic ? '#8B70E0'
                : isOOSLabel ? '#3A332C'
                : '#A39B8C'

              const strokeWidth = isSelected ? 1.5 : (isFocused || isRelated) ? 1.5 : 1

              const label = fret === 0
                ? OPEN_STRINGS[stringIdx]
                : overlay === 'off' ? null
                : overlay === 'intervals' ? getInterval(semi)
                : getFretNote(stringIdx, fret)

              const textFill = isSelected ? '#fff'
                : isTonic ? '#fff'
                : isFocused ? '#E8E2D6'
                : isRelated ? '#C4BCAF'
                : (showPentatonic && isPenta) ? '#6B47C9'
                : isOOSLabel ? '#6B6357'
                : '#A39B8C'

              return (
                <g key={`${stringIdx}-${fret}`} className="cursor-pointer"
                  onMouseEnter={() => { setHoveredPos({ si: stringIdx, f: fret }); setNoteHighlight(semi) }}
                  onMouseLeave={() => { setHoveredPos(null); clearHighlight() }}
                  onClick={() => toggleFret(stringIdx, fret)}>
                  {isFocused && (
                    <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="#6B47C9" strokeWidth={2} opacity={0.7} />
                  )}
                  {isRelated && (
                    <circle cx={cx} cy={cy} r={r + 3} fill="none" stroke={chordColor} strokeWidth={1} strokeOpacity={0.6} />
                  )}
                  <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
                  {label && (
                    <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize={7.5} fill={textFill}
                      className="pointer-events-none select-none">{label}</text>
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
