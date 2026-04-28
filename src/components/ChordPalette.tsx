import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { diatonicChords, borrowedChords, chordSymbol, romanNumeral, chordTones, noteToSemitone } from '../theory'
import { useHighlight, chordIsRelated, accentAt } from '../store/highlight'
import Tooltip from './Tooltip'
import type { Chord } from '../types'

const MAX_PER_COL = 4
const COL_W = 82

function splitIntoColumns<T>(arr: T[]): T[][] {
  const cols: T[][] = []
  for (let i = 0; i < arr.length; i += MAX_PER_COL) {
    cols.push(arr.slice(i, i + MAX_PER_COL))
  }
  return cols
}

export default function ChordPalette() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const { source, chordRoot, chordQuality, chordColor, setChordHighlight, clearHighlight } = useHighlight()
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const diatonic = diatonicChords(key.tonic, key.mode)
  const borrowed = borrowedChords(key.tonic, key.mode)

  const diatonicCols = splitIntoColumns(diatonic)
  const borrowedCols = splitIntoColumns(borrowed)

  function borrowedRoman(id: string): string {
    return id.replace(/^b-/, '').replace(/^b/, '♭')
  }

  function addToSection(template: Chord) {
    if (!sectionId) return
    addChord(sectionId, { ...template, id: uuidv4() })
  }

  type ColDef = {
    key: string
    label: string
    labelTip?: string
    items: Chord[]
    isBorrowed: boolean
  }

  const columns: ColDef[] = [
    ...diatonicCols.map((items, ci) => ({
      key: `dia-${ci}`,
      label: ci === 0 ? 'Diatonic' : '',
      labelTip: ci === 0 ? 'Built entirely from notes in the current key' : undefined,
      items,
      isBorrowed: false,
    })),
    ...borrowedCols.map((items, ci) => ({
      key: `bor-${ci}`,
      label: ci === 0 ? 'Borrowed' : '',
      labelTip: ci === 0 ? 'Taken from the parallel minor/major key — adds color and contrast' : undefined,
      items,
      isBorrowed: true,
    })),
  ]

  const labelStyle: React.CSSProperties = {
    fontSize: 9,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#6B6357',
    cursor: 'default',
  }

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ width: columns.length * COL_W }}>
      {/* Title bar — same height as SuggestionPanel's "What comes next?" header */}
      <div className="flex items-baseline gap-2 px-3 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #3A332C' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontStyle: 'italic', color: '#A39B8C' }}>
          Chord Palette
        </span>
      </div>

      {/* Columns */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {columns.map((col) => (
          <div
            key={col.key}
            className="flex flex-col overflow-hidden flex-shrink-0"
            style={{ width: COL_W }}
          >
            {/* Group label */}
            <div className="flex items-center px-1.5 flex-shrink-0" style={{ height: 22 }}>
              {col.label ? (
                col.labelTip ? (
                  <Tooltip tip={col.labelTip}>
                    <span style={labelStyle}>{col.label}</span>
                  </Tooltip>
                ) : (
                  <span style={labelStyle}>{col.label}</span>
                )
              ) : null}
            </div>

            {/* Tiles */}
            <div className="flex flex-col gap-0.5 px-1 pb-1">
              {col.items.map((chord) => {
                const tones = chordTones(chord).map(s => s % 12)
                const rootSemi = noteToSemitone(chord.root)
                const isFocused = hoveredId === chord.id
                const isRelated = !isFocused && chordIsRelated(source, chordRoot, chordQuality, rootSemi, chord.quality)
                const borderColor = col.isBorrowed ? '#4A9B96' : '#3A332C'
                const bgColor = isFocused
                  ? col.isBorrowed ? 'rgba(74,155,150,0.15)' : 'rgba(107,71,201,0.15)'
                  : col.isBorrowed ? 'rgba(74,155,150,0.08)' : 'transparent'
                const boxShadow = isFocused
                  ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9'
                  : isRelated ? `0 0 0 1px ${accentAt(chordColor, 0.6)}` : undefined
                const roman = col.isBorrowed ? borrowedRoman(chord.id) : romanNumeral(chord, key)
                const romanColor = col.isBorrowed ? '#4A9B96' : '#6B6357'

                return (
                  <button
                    key={chord.id}
                    className="flex items-baseline gap-1 w-full text-left cursor-pointer select-none hover:brightness-110 active:scale-95 transition-[box-shadow,background] duration-100"
                    style={{
                      padding: '4px 6px',
                      background: bgColor,
                      border: `1px solid ${borderColor}`,
                      borderLeft: `2px solid ${borderColor}`,
                      borderRadius: 4,
                      boxShadow,
                    }}
                    onMouseEnter={() => {
                      setHoveredId(chord.id)
                      setChordHighlight(rootSemi, chord.quality, tones, col.isBorrowed ? '#4A9B96' : '#6B47C9')
                    }}
                    onMouseLeave={() => { setHoveredId(null); clearHighlight() }}
                    onClick={() => addToSection(chord)}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData('chord', JSON.stringify({ ...chord, id: uuidv4() }))
                      e.dataTransfer.setData('fromSection', '')
                    }}
                  >
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600,
                      lineHeight: 1, flexShrink: 0,
                      color: col.isBorrowed ? (isFocused ? '#E8E2D6' : '#4A9B96') : (isFocused ? '#E8E2D6' : '#A39B8C'),
                    }}>
                      {chordSymbol(chord)}
                    </span>
                    {roman && (
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1,
                        flexShrink: 0, color: romanColor,
                      }}>
                        {roman}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
