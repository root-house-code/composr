import { useEffect, useRef, useState } from 'react'
import type { Chord, ChordQuality, NoteName } from '../types'
import { useStore } from '../store'
import { chordSymbol } from '../theory'

const NOTES_SHARP: NoteName[] = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
const NOTES_FLAT: NoteName[]  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
const QUALITIES: ChordQuality[] = [
  'maj','min','dim','aug','sus2','sus4',
  '7','maj7','m7','m7b5','dim7','6','m6','9','add9',
]
const QUALITY_LABELS: Record<ChordQuality, string> = {
  maj:'major', min:'minor', dim:'dim', aug:'aug',
  sus2:'sus2', sus4:'sus4', '7':'dom 7', maj7:'maj7',
  m7:'m7', m7b5:'m7♭5', dim7:'dim7', '6':'6', m6:'m6', '9':'9', add9:'add9',
}

interface Props {
  chord: Chord
  sectionId: string
  onClose: () => void
  anchorRect?: DOMRect
}

export default function ChordEditor({ chord, sectionId, onClose, anchorRect }: Props) {
  const updateChord = useStore(s => s.updateChord)
  const deleteChord = useStore(s => s.deleteChord)
  const [local, setLocal] = useState<Chord>(chord)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick) }
  }, [onClose])

  function commit(patch: Partial<Chord>) {
    const updated = { ...local, ...patch }
    setLocal(updated)
    updateChord(sectionId, chord.id, patch)
  }

  const noteRow = (label: string, field: 'root' | 'bass', current: NoteName | null) => (
    <div>
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className="flex flex-wrap gap-1">
        {field === 'bass' && (
          <button
            className={`px-2 py-0.5 rounded text-xs ${!current ? 'bg-indigo-600 text-white' : 'bg-[#252b3b] text-slate-400 hover:bg-[#2d3348]'}`}
            onClick={() => commit({ bass: null })}
          >none</button>
        )}
        {NOTES_SHARP.map(n => (
          <button
            key={n}
            className={`px-2 py-0.5 rounded text-xs ${current && (current === n || (field === 'root' && current === n)) ? 'bg-indigo-600 text-white' : 'bg-[#252b3b] text-slate-400 hover:bg-[#2d3348]'}`}
            onClick={() => commit(field === 'root' ? { root: n } : { bass: n })}
          >{n}</button>
        ))}
        {NOTES_FLAT.filter(n => n.includes('b')).map(n => (
          <button
            key={n}
            className={`px-2 py-0.5 rounded text-xs ${current === n ? 'bg-indigo-600 text-white' : 'bg-[#252b3b] text-slate-400 hover:bg-[#2d3348]'}`}
            onClick={() => commit(field === 'root' ? { root: n } : { bass: n })}
          >{n}</button>
        ))}
      </div>
    </div>
  )

  // Position the popover near the anchor
  const style: React.CSSProperties = anchorRect
    ? { position: 'fixed', top: Math.min(anchorRect.bottom + 4, window.innerHeight - 360), left: Math.max(anchorRect.left, 8), zIndex: 50 }
    : { position: 'fixed', top: '30%', left: '50%', transform: 'translateX(-50%)', zIndex: 50 }

  return (
    <div ref={ref} style={style} className="w-80 bg-[#1e2433] border border-[#2d3348] rounded-lg shadow-2xl p-3 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-slate-200">{chordSymbol(local)}</span>
        <div className="flex gap-2">
          <button
            className="text-xs text-red-400 hover:text-red-300 px-2 py-0.5 rounded hover:bg-red-900/20"
            onClick={() => { deleteChord(sectionId, chord.id); onClose() }}
          >delete</button>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-sm leading-none">✕</button>
        </div>
      </div>

      {noteRow('Root', 'root', local.root)}

      <div>
        <div className="text-xs text-slate-500 mb-1">Quality</div>
        <div className="flex flex-wrap gap-1">
          {QUALITIES.map(q => (
            <button
              key={q}
              className={`px-2 py-0.5 rounded text-xs ${local.quality === q ? 'bg-indigo-600 text-white' : 'bg-[#252b3b] text-slate-400 hover:bg-[#2d3348]'}`}
              onClick={() => commit({ quality: q })}
            >{QUALITY_LABELS[q]}</button>
          ))}
        </div>
      </div>

      {noteRow('Bass (slash chord)', 'bass', local.bass)}

      <div>
        <div className="text-xs text-slate-500 mb-1">Duration — {local.durationBeats} beats</div>
        <div className="flex gap-1 items-center">
          <button className="px-2 py-0.5 bg-[#252b3b] rounded text-xs text-slate-300 hover:bg-[#2d3348]"
            onClick={() => commit({ durationBeats: Math.max(0.5, +(local.durationBeats - 0.5).toFixed(1)) })}>−½</button>
          <div className="flex-1 h-1.5 bg-[#252b3b] rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${Math.min(100, local.durationBeats / 8 * 100)}%` }} />
          </div>
          <button className="px-2 py-0.5 bg-[#252b3b] rounded text-xs text-slate-300 hover:bg-[#2d3348]"
            onClick={() => commit({ durationBeats: Math.min(16, +(local.durationBeats + 0.5).toFixed(1)) })}>+½</button>
        </div>
      </div>
    </div>
  )
}
