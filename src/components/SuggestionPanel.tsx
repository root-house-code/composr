import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { nextChordSuggestions, chordSymbol, romanNumeral } from '../theory'
import type { ChordSuggestion } from '../theory'

const GROUP_LABELS: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'Strong moves',
  'diatonic':          'Diatonic',
  'secondary-dominant':'Secondary dominant',
  'borrowed':          'Borrowed',
  'chromatic':         'Chromatic',
}

const GROUP_COLORS: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'text-indigo-300',
  'diatonic':          'text-slate-300',
  'secondary-dominant':'text-orange-300',
  'borrowed':          'text-indigo-300',
  'chromatic':         'text-red-400',
}

const GROUP_DOT: Record<ChordSuggestion['group'], string> = {
  'strong-diatonic':    'bg-indigo-500',
  'diatonic':          'bg-slate-500',
  'secondary-dominant':'bg-orange-500',
  'borrowed':          'bg-indigo-600',
  'chromatic':         'bg-red-600',
}

export default function SuggestionPanel() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const section = song.sections.find(s => s.id === sectionId)
  const key = sectionKey(sectionId)

  if (!section || section.progression.length === 0) {
    return (
      <div className="p-3 text-xs text-slate-600 text-center">
        Add a chord to see suggestions.
      </div>
    )
  }

  const suggestions = nextChordSuggestions(section.progression, key)

  // Group and order
  const ORDER: ChordSuggestion['group'][] = ['strong-diatonic','secondary-dominant','borrowed','diatonic','chromatic']
  const grouped = ORDER.map(g => ({
    group: g,
    items: suggestions.filter(s => s.group === g),
  })).filter(g => g.items.length > 0)

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-3 py-2 border-b border-[#2d3348] flex-shrink-0">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">What comes next?</div>
        <div className="text-[10px] text-slate-600 mt-0.5">After {chordSymbol(section.progression[section.progression.length - 1])}</div>
      </div>

      <div className="flex flex-col gap-2 p-2">
        {grouped.map(({ group, items }) => (
          <div key={group}>
            <div className="text-[10px] text-slate-600 uppercase tracking-wider px-1 mb-1">{GROUP_LABELS[group]}</div>
            {items.map((sug, i) => {
              const roman = romanNumeral(sug.chord, key)
              return (
                <button
                  key={i}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[#1e2433] transition-colors text-left group"
                  onClick={() => addChord(sectionId, { ...sug.chord, id: uuidv4() })}
                >
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${GROUP_DOT[group]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className={`text-sm font-medium ${GROUP_COLORS[group]}`}>{chordSymbol(sug.chord)}</span>
                      <span className="text-[10px] text-slate-600">{roman}</span>
                    </div>
                    <div className="text-[10px] text-slate-600 truncate">{sug.rationale}</div>
                  </div>
                  <span className="text-xs text-slate-700 group-hover:text-slate-400 flex-shrink-0">+</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
