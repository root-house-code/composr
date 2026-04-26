import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { diatonicChords, borrowedChords, chordSymbol, romanNumeral, chordTones, noteToSemitone } from '../theory'
import { useHighlight, hasOverlap } from '../store/highlight'
import Tooltip from './Tooltip'
import type { Chord } from '../types'

export default function ChordPalette() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const { semis: hlSemis, setHighlight, clearHighlight } = useHighlight()

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const diatonic = diatonicChords(key.tonic, key.mode)
  const borrowed = borrowedChords(key.tonic, key.mode)

  function borrowedRoman(id: string): string {
    return id.replace(/^b-/, '').replace(/^b/, '♭')
  }

  function addToSection(template: Chord) {
    if (!sectionId) return
    addChord(sectionId, { ...template, id: uuidv4() })
  }

  function chordHover(chord: Chord) {
    setHighlight(chordTones(chord).map(s => s % 12), noteToSemitone(chord.root))
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 9,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    lineHeight: 1.2,
    color: '#6B6357',
    cursor: 'default',
  }

  return (
    <div className="flex flex-col overflow-hidden">
      <div className="px-3 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #3A332C' }}>
        <div style={{ ...labelStyle, color: '#A39B8C', fontSize: 11 }}>Chord Palette</div>
        <div className="text-[10px] mt-0.5" style={{ color: '#6B6357' }}>{key.tonic} {key.mode.replace('-', ' ')}</div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Diatonic column */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden"
          style={{ borderRight: '1px solid #3A332C' }}>
          <Tooltip tip="Built entirely from notes in the current key">
            <div className="px-1.5 pt-1.5 pb-0.5 flex-shrink-0" style={labelStyle}>Diatonic</div>
          </Tooltip>
          <div className="flex flex-col gap-0.5 px-1 pb-2">
            {diatonic.length === 0 ? (
              <div className="text-[10px] px-1 py-2" style={{ color: '#6B6357' }}>—</div>
            ) : diatonic.map((chord) => {
              const tones = chordTones(chord).map(s => s % 12)
              const isHlit = hasOverlap(hlSemis, tones)
              return (
                <button
                  key={chord.id}
                  className="flex items-center gap-1 px-1.5 py-1 text-left group transition-[border-color,box-shadow,background]"
                  style={{
                    background: isHlit ? 'rgba(107,71,201,0.15)' : '#221E1A',
                    border: `1px solid ${isHlit ? '#6B47C9' : '#3A332C'}`,
                    boxShadow: isHlit ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9' : undefined,
                    borderRadius: 6,
                  }}
                  onMouseEnter={() => chordHover(chord)}
                  onMouseLeave={clearHighlight}
                  onClick={() => addToSection(chord)}
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.setData('chord', JSON.stringify({ ...chord, id: uuidv4() }))
                    e.dataTransfer.setData('fromSection', '')
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, width: 20, textAlign: 'center', flexShrink: 0, color: '#6B6357' }}>
                    {romanNumeral(chord, key)}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500, color: isHlit ? '#E8E2D6' : '#A39B8C' }}>
                    {chordSymbol(chord)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Borrowed column */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden">
          <Tooltip tip="Taken from the parallel minor/major key — adds color and contrast">
            <div className="px-1.5 pt-1.5 pb-0.5 flex-shrink-0" style={labelStyle}>Borrowed</div>
          </Tooltip>
          <div className="flex flex-col gap-0.5 px-1 pb-2">
            {borrowed.length === 0 ? (
              <div className="text-[10px] px-1 py-2" style={{ color: '#6B6357' }}>—</div>
            ) : borrowed.map(chord => {
              const tones = chordTones(chord).map(s => s % 12)
              const isHlit = hasOverlap(hlSemis, tones)
              return (
                <button
                  key={chord.id}
                  className="flex items-center gap-1 px-1.5 py-1 text-left group transition-[border-color,box-shadow,background]"
                  style={{
                    background: isHlit ? 'rgba(107,71,201,0.15)' : 'rgba(74,155,150,0.08)',
                    border: `1px solid ${isHlit ? '#6B47C9' : '#4A9B96'}`,
                    borderLeft: `2px solid ${isHlit ? '#6B47C9' : '#4A9B96'}`,
                    boxShadow: isHlit ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9' : undefined,
                    borderRadius: 6,
                  }}
                  onMouseEnter={() => chordHover(chord)}
                  onMouseLeave={clearHighlight}
                  onClick={() => addToSection(chord)}
                  draggable
                  onDragStart={e => {
                    e.dataTransfer.setData('chord', JSON.stringify({ ...chord, id: uuidv4() }))
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, width: 20, textAlign: 'center', flexShrink: 0, color: isHlit ? '#6B47C9' : '#4A9B96' }}>
                    {borrowedRoman(chord.id)}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500, color: isHlit ? '#E8E2D6' : '#4A9B96' }}>
                    {chordSymbol(chord)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
