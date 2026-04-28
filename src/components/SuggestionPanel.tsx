import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { nextChordSuggestions, chordSymbol, romanNumeral, chordTones, noteToSemitone } from '../theory'
import { useHighlight, chordIsRelated, accentAt } from '../store/highlight'
import Tooltip from './Tooltip'
import type { ChordSuggestion } from '../theory'

const GROUP_LABELS: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'Strong',
  'diatonic':          'Diatonic',
  'secondary-dominant':'Sec. Dom',
  'borrowed':          'Borrowed',
  'chromatic':         'Chromatic',
}

const GROUP_TIPS: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'V→I-type resolutions — the strongest, most satisfying moves in the key',
  'diatonic':          'Built entirely from notes in the current key',
  'secondary-dominant':'Acts as V of the next chord — borrows tension to pull toward a target',
  'borrowed':          'Taken from the parallel minor/major key for color and contrast',
  'chromatic':         'Uses notes outside the key — adds surprise or dramatic tension',
}

const GROUP_ACCENT: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    '#C99948',
  'diatonic':          '#6B6357',
  'secondary-dominant':'#C99948',
  'borrowed':          '#4A9B96',
  'chromatic':         '#8B7BAA',
}

const GROUP_BG: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'rgba(201,153,72,0.08)',
  'diatonic':          'transparent',
  'secondary-dominant':'rgba(201,153,72,0.08)',
  'borrowed':          'rgba(74,155,150,0.08)',
  'chromatic':         'rgba(139,123,170,0.08)',
}

const GROUP_CHORD_COLOR: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    '#6B47C9',
  'diatonic':          '#6B47C9',
  'secondary-dominant':'#C99948',
  'borrowed':          '#4A9B96',
  'chromatic':         '#6B47C9',
}

const ACCENTED_GROUPS = new Set(['strong-diatonic', 'secondary-dominant', 'borrowed', 'chromatic'])

const labelStyle: React.CSSProperties = {
  fontSize: 9,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#6B6357',
  cursor: 'default',
}

export default function SuggestionPanel() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const { source, chordRoot, chordQuality, chordColor, setChordHighlight, clearHighlight } = useHighlight()
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const section = song.sections.find(s => s.id === sectionId)
  const key = sectionKey(sectionId)

  if (!section || section.progression.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-xs" style={{ color: '#6B6357' }}>
        Add a chord to see suggestions.
      </div>
    )
  }

  const suggestions = nextChordSuggestions(section.progression, key)
  const lastChord = section.progression[section.progression.length - 1]

  const ORDER: ChordSuggestion['group'][] = ['strong-diatonic', 'secondary-dominant', 'borrowed', 'diatonic', 'chromatic']
  const grouped = ORDER.map(g => ({
    group: g,
    items: suggestions.filter(s => s.group === g),
  })).filter(g => g.items.length > 0)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header — aligned with ChordPalette title bar */}
      <div className="flex items-baseline gap-3 px-3 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #3A332C' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontStyle: 'italic', color: '#A39B8C' }}>
          What comes next?
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#6B6357' }}>
          after <span style={{ color: '#A39B8C' }}>{chordSymbol(lastChord)}</span>
        </span>
      </div>

      {/* Columns */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {grouped.map(({ group, items }, gi) => {
          const accent = GROUP_ACCENT[group]
          const accented = ACCENTED_GROUPS.has(group)
          return (
            <div key={group} className="flex flex-col flex-1 min-w-0 overflow-hidden"
              style={{ borderRight: gi < grouped.length - 1 ? '1px solid #3A332C' : undefined }}>

              {/* Group label — same 22px height as ChordPalette */}
              <div className="flex items-center gap-1.5 px-1.5 flex-shrink-0" style={{ height: 22 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: accent, flexShrink: 0 }} />
                <Tooltip tip={GROUP_TIPS[group]}>
                  <span style={labelStyle}>{GROUP_LABELS[group]}</span>
                </Tooltip>
              </div>

              {/* Tiles — same visual style as ChordPalette / ChordTile */}
              <div className="flex flex-col gap-0.5 px-1 pb-1">
                {items.slice(0, 4).map((sug, i) => {
                  const roman = romanNumeral(sug.chord, key)
                  const tones = chordTones(sug.chord).map(s => s % 12)
                  const rootSemi = noteToSemitone(sug.chord.root)
                  const chipKey = `${group}-${i}`
                  const isFocused = hoveredKey === chipKey
                  const isRelated = !isFocused && chordIsRelated(source, chordRoot, chordQuality, rootSemi, sug.chord.quality)

                  const boxShadow = isFocused
                    ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9'
                    : isRelated ? `0 0 0 1px ${accentAt(chordColor, 0.6)}` : undefined

                  const bgColor = isFocused ? 'rgba(107,71,201,0.12)' : GROUP_BG[group]
                  const borderColor = accented ? accent : '#3A332C'

                  // Sub-info line: roman · rationale (rationale alone if no roman)
                  const subInfo = roman && sug.rationale
                    ? `${roman} · ${sug.rationale}`
                    : roman || sug.rationale || ''

                  return (
                    <button
                      key={i}
                      className="w-full text-left cursor-pointer select-none hover:brightness-110 active:scale-95 transition-[background,box-shadow] duration-100"
                      style={{
                        padding: '4px 6px',
                        display: 'flex', alignItems: 'baseline', gap: 4,
                        background: bgColor,
                        border: `1px solid ${borderColor}`,
                        borderLeft: `2px solid ${borderColor}`,
                        borderRadius: 4,
                        boxShadow,
                      }}
                      onMouseEnter={() => {
                        setHoveredKey(chipKey)
                        setChordHighlight(rootSemi, sug.chord.quality, tones, GROUP_CHORD_COLOR[group])
                      }}
                      onMouseLeave={() => { setHoveredKey(null); clearHighlight() }}
                      onClick={() => addChord(sectionId, { ...sug.chord, id: uuidv4() })}
                    >
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600,
                        lineHeight: 1, flexShrink: 0,
                        color: isFocused ? '#E8E2D6' : accented ? accent : '#E8E2D6',
                      }}>
                        {chordSymbol(sug.chord)}
                      </span>
                      {subInfo && (
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1,
                          flexShrink: 1, color: accented ? accent : '#6B6357',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          {subInfo}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
