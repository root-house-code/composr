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
  'secondary-dominant':'Sec.Dom',
  'borrowed':          'Borrowed',
  'chromatic':         'Chrom.',
}

const GROUP_TIPS: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'V→I-type resolutions — the strongest, most satisfying moves in the key',
  'diatonic':          'Built entirely from notes in the current key',
  'secondary-dominant':'Acts as V of the next chord — borrows tension to pull toward a target',
  'borrowed':          'Taken from the parallel minor/major key for color and contrast',
  'chromatic':         'Uses notes outside the key — adds surprise or dramatic tension',
}

// Matches the function-tag color system used in ChordTile
const GROUP_ACCENT: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    '#C99948',
  'diatonic':          '#6B6357',
  'secondary-dominant':'#C99948',
  'borrowed':          '#4A9B96',
  'chromatic':         '#8B7BAA',
}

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
      <div className="p-3 text-xs text-center" style={{ color: '#6B6357' }}>
        Add a chord to see suggestions.
      </div>
    )
  }

  const suggestions = nextChordSuggestions(section.progression, key)

  const ORDER: ChordSuggestion['group'][] = ['strong-diatonic','secondary-dominant','borrowed','diatonic','chromatic']
  const grouped = ORDER.map(g => ({
    group: g,
    items: suggestions.filter(s => s.group === g),
  })).filter(g => g.items.length > 0)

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
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #3A332C' }}>
        <div style={{ ...labelStyle, color: '#A39B8C', fontSize: 11 }}>What comes next?</div>
        <div className="text-[10px] mt-0.5" style={{ color: '#6B6357' }}>
          After <span style={{ fontFamily: 'var(--font-mono)' }}>{chordSymbol(section.progression[section.progression.length - 1])}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="flex h-full">
          {grouped.map(({ group, items }) => {
            const accent = GROUP_ACCENT[group]
            return (
              <div key={group} className="flex flex-col flex-1 min-w-0 overflow-y-auto"
                style={{ borderRight: '1px solid #3A332C' }}>
                <div className="flex items-center gap-1 px-1.5 py-1.5 flex-shrink-0"
                  style={{ borderBottom: '1px solid #3A332C' }}>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: accent }} />
                  <Tooltip tip={GROUP_TIPS[group]}>
                    <div style={labelStyle}>{GROUP_LABELS[group]}</div>
                  </Tooltip>
                </div>

                <div className="flex flex-col gap-0.5 p-1">
                  {items.map((sug, i) => {
                    const roman = romanNumeral(sug.chord, key)
                    const tones = chordTones(sug.chord).map(s => s % 12)
                    const isHlit = hasOverlap(hlSemis, tones)
                    return (
                      <button
                        key={i}
                        className="w-full px-1.5 py-1 text-left transition-[border-color,box-shadow,background]"
                        style={{
                          background: isHlit ? 'rgba(107,71,201,0.15)' : '#221E1A',
                          border: '1px solid #3A332C',
                          borderLeft: `2px solid ${accent}`,
                          boxShadow: isHlit ? '0 0 0 2px #1A1714, 0 0 0 4px #6B47C9' : undefined,
                          borderRadius: 6,
                        }}
                        onMouseEnter={() => setHighlight(tones, noteToSemitone(sug.chord.root))}
                        onMouseLeave={clearHighlight}
                        onClick={() => addChord(sectionId, { ...sug.chord, id: uuidv4() })}
                        title={sug.rationale}
                      >
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 500, lineHeight: 1, color: '#E8E2D6' }}>
                          {chordSymbol(sug.chord)}
                        </div>
                        {group !== 'secondary-dominant' && roman && (
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1, marginTop: 2, color: accent }}>
                            {roman}
                          </div>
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
    </div>
  )
}
