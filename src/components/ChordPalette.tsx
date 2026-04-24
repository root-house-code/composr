import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { diatonicChords, borrowedChords, chordSymbol } from '../theory'
import type { Chord } from '../types'

export default function ChordPalette() {
  const { song, focusedSectionId, sectionKey, addChord } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    addChord: s.addChord,
  })))

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)
  const diatonic = diatonicChords(key.tonic, key.mode)
  const borrowed = borrowedChords(key.tonic, key.mode)

  const DEGREE_LABELS = ['I','II','III','IV','V','VI','VII']

  function addToSection(template: Chord) {
    if (!sectionId) return
    addChord(sectionId, { ...template, id: uuidv4() })
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-3 py-2 border-b border-[#2d3348] flex-shrink-0">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Chord Palette</div>
        <div className="text-[10px] text-slate-600 mt-0.5">{key.tonic} {key.mode.replace('-', ' ')}</div>
      </div>

      {diatonic.length === 0 ? (
        <div className="p-3 text-xs text-slate-600 text-center">
          Diatonic chords not available for this scale.
        </div>
      ) : (
        <>
          <div className="px-2 pt-2 pb-1 text-[10px] text-slate-600 uppercase tracking-wider">Diatonic</div>
          <div className="flex flex-col gap-1 px-2">
            {diatonic.map((chord, i) => (
              <button
                key={chord.id}
                className="flex items-center gap-2 px-2 py-1.5 rounded bg-[#1a1e2e] border border-[#2d3348] hover:border-indigo-500/50 hover:bg-[#1e2433] transition-colors text-left group"
                onClick={() => addToSection(chord)}
                draggable
                onDragStart={e => {
                  e.dataTransfer.setData('chord', JSON.stringify({ ...chord, id: uuidv4() }))
                  e.dataTransfer.setData('fromSection', '')
                }}
              >
                <span className="text-[10px] text-slate-600 w-4 text-center">{DEGREE_LABELS[i]}</span>
                <span className="text-sm font-medium text-slate-200 group-hover:text-white">{chordSymbol(chord)}</span>
                <span className="ml-auto text-[10px] text-slate-600 group-hover:text-slate-400">+</span>
              </button>
            ))}
          </div>

          {borrowed.length > 0 && (
            <>
              <div className="px-2 pt-3 pb-1 text-[10px] text-slate-600 uppercase tracking-wider">Borrowed</div>
              <div className="flex flex-col gap-1 px-2">
                {borrowed.map(chord => (
                  <button
                    key={chord.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded bg-indigo-950/30 border border-indigo-700/30 hover:border-indigo-500/50 hover:bg-indigo-950/50 transition-colors text-left group"
                    onClick={() => addToSection(chord)}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData('chord', JSON.stringify({ ...chord, id: uuidv4() }))
                    }}
                  >
                    <span className="w-4" />
                    <span className="text-sm font-medium text-indigo-200 group-hover:text-white">{chordSymbol(chord)}</span>
                    <span className="ml-auto text-[10px] text-indigo-700 group-hover:text-indigo-400">+</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
