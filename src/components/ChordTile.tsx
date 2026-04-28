import { useState, useRef } from 'react'
import type { Chord, FunctionTag, KeySignature } from '../types'
import { chordSymbol, romanNumeral, functionTag, chordTones, noteToSemitone } from '../theory'
import { useHighlight, chordIsRelated, accentAt } from '../store/highlight'
import ChordEditor from './ChordEditor'

const TAG_BORDER: Record<FunctionTag, string> = {
  'diatonic':           '#3A332C',
  'secondary-dominant': '#C99948',
  'borrowed':           '#4A9B96',
  'chromatic':          '#8B7BAA',
}
const TAG_NUMERAL: Record<FunctionTag, string> = {
  'diatonic':           '#6B6357',
  'secondary-dominant': '#C99948',
  'borrowed':           '#4A9B96',
  'chromatic':          '#8B7BAA',
}
const TAG_BG_SOFT: Record<FunctionTag, string> = {
  'diatonic':           'transparent',
  'secondary-dominant': 'rgba(201,153,72,0.08)',
  'borrowed':           'rgba(74,155,150,0.08)',
  'chromatic':          'rgba(139,123,170,0.08)',
}
// Color sent to the store when THIS chord is hovered (fretboard/piano note rings use this)
const TAG_CHORD_COLOR: Record<FunctionTag, string> = {
  'diatonic':           '#6B47C9',
  'secondary-dominant': '#C99948',
  'borrowed':           '#4A9B96',
  'chromatic':          '#6B47C9',
}

interface Props {
  chord: Chord
  sectionId: string
  sectionKey: KeySignature
  showRoman: boolean
  isDragging?: boolean
}

export default function ChordTile({ chord, sectionId, sectionKey, showRoman, isDragging }: Props) {
  const [editing, setEditing] = useState(false)
  const [anchorRect, setAnchorRect] = useState<DOMRect>()
  const [isLocalHover, setIsLocalHover] = useState(false)
  const tileRef = useRef<HTMLDivElement>(null)

  const { source, chordRoot, chordQuality, chordColor, setChordHighlight, clearHighlight } = useHighlight()

  const tag = functionTag(chord, sectionKey)
  const roman = romanNumeral(chord, sectionKey)
  const symbol = chordSymbol(chord)
  const tones = chordTones(chord).map(s => s % 12)
  const rootSemi = noteToSemitone(chord.root)

  // Focused = cursor is directly on this tile
  const isFocused = isLocalHover
  // Related = same chord (root+quality) is being hovered somewhere else in the app
  const isRelated = !isLocalHover && chordIsRelated(source, chordRoot, chordQuality, rootSemi, chord.quality)

  function openEditor(e: React.MouseEvent) {
    e.stopPropagation()
    setAnchorRect(tileRef.current?.getBoundingClientRect())
    setEditing(true)
  }

  const borderColor = TAG_BORDER[tag]
  const bgColor = isFocused ? 'rgba(107,71,201,0.15)' : TAG_BG_SOFT[tag]
  const boxShadow = isFocused
    ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9'
    : isRelated
      ? `0 0 0 1px ${accentAt(chordColor, 0.6)}`
      : undefined

  return (
    <>
      <div
        ref={tileRef}
        style={{
          opacity: isDragging ? 0.4 : 1,
          background: bgColor,
          border: `1px solid ${borderColor}`,
          borderLeft: `2px solid ${borderColor}`,
          boxShadow,
          color: '#E8E2D6',
          borderRadius: 6,
        }}
        className="relative flex flex-col items-center justify-center cursor-pointer select-none w-full hover:brightness-110 active:scale-95 px-1 py-2 transition-[box-shadow,background] duration-100"
        onClick={openEditor}
        onMouseEnter={() => {
          setIsLocalHover(true)
          setChordHighlight(rootSemi, chord.quality, tones, TAG_CHORD_COLOR[tag])
        }}
        onMouseLeave={() => {
          setIsLocalHover(false)
          clearHighlight()
        }}
        title={`${symbol} — ${tag.replace('-', ' ')}`}
      >
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 14,
          fontWeight: 500,
          lineHeight: 1,
          letterSpacing: '-0.01em',
        }}>{symbol}</span>
        {showRoman && roman && (
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            lineHeight: 1,
            marginTop: 3,
            color: TAG_NUMERAL[tag],
          }}>
            {roman}
          </span>
        )}
      </div>

      {editing && (
        <ChordEditor
          chord={chord}
          sectionId={sectionId}
          onClose={() => setEditing(false)}
          anchorRect={anchorRect}
        />
      )}
    </>
  )
}
