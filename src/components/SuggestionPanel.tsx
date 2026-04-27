import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { nextChordSuggestions, chordSymbol, romanNumeral, chordTones, noteToSemitone } from '../theory'
import { useHighlight, hasOverlap } from '../store/highlight'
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

// Groups that get a colored left-border and colored chord text
const ACCENTED_GROUPS = new Set(['secondary-dominant', 'borrowed', 'chromatic'])

export default function SuggestionPanel() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const { semis: hlSemis, setHighlight, clearHighlight } = useHighlight()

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

  const labelStyle: React.CSSProperties = {
    fontSize: 9,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#6B6357',
    cursor: 'default',
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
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

              {/* Group label */}
              <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-1 flex-shrink-0">
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: accent, flexShrink: 0 }} />
                <Tooltip tip={GROUP_TIPS[group]}>
                  <span style={labelStyle}>{GROUP_LABELS[group]}</span>
                </Tooltip>
              </div>

              {/* Chips */}
              <div className="flex flex-col gap-0.5 px-1.5 pb-1.5 overflow-y-auto">
                {items.slice(0, 3).map((sug, i) => {
                  const roman = romanNumeral(sug.chord, key)
                  const tones = chordTones(sug.chord).map(s => s % 12)
                  const isHlit = hasOverlap(hlSemis, tones)
                  const chordColor = accented ? accent : '#E8E2D6'

                  return (
                    <button
                      key={i}
                      className="w-full text-left transition-[background,box-shadow]"
                      style={{
                        background: isHlit ? 'rgba(107,71,201,0.12)' : '#221E1A',
                        border: '1px solid #3A332C',
                        borderLeft: accented ? `2px solid ${accent}` : '1px solid #3A332C',
                        borderRadius: accented ? '0 4px 4px 0' : 4,
                        boxShadow: isHlit ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9' : undefined,
                        padding: '4px 6px',
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 5,
                      }}
                      onMouseEnter={() => setHighlight(tones, noteToSemitone(sug.chord.root))}
                      onMouseLeave={clearHighlight}
                      onClick={() => addChord(sectionId, { ...sug.chord, id: uuidv4() })}
                    >
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, lineHeight: 1, color: chordColor, flexShrink: 0 }}>
                        {chordSymbol(sug.chord)}
                      </span>
                      {roman && (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1, color: accented ? accent : '#6B6357', flexShrink: 0 }}>
                          {roman}
                        </span>
                      )}
                      <span style={{ flex: 1 }} />
                      <span style={{ fontSize: 9, fontStyle: 'italic', color: '#6B6357', lineHeight: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '50%' }}>
                        {sug.rationale}
                      </span>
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
