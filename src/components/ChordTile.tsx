import { useState, useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Chord, FunctionTag, KeySignature } from '../types'
import { chordSymbol, romanNumeral, functionTag } from '../theory'
import ChordEditor from './ChordEditor'

const TAG_STYLES: Record<FunctionTag, string> = {
  'diatonic':           'bg-[#1e2433] border-[#2d3348] text-slate-200',
  'secondary-dominant': 'bg-orange-950/60 border-orange-700/60 text-orange-200',
  'borrowed':           'bg-indigo-950/60 border-indigo-600/60 text-indigo-200',
  'chromatic':          'bg-red-950/40 border-red-800/40 text-red-300',
}
const TAG_DOT: Record<FunctionTag, string> = {
  'diatonic':           'bg-slate-500',
  'secondary-dominant': 'bg-orange-400',
  'borrowed':           'bg-indigo-400',
  'chromatic':          'bg-red-500',
}
interface Props {
  chord: Chord
  sectionId: string
  sectionKey: KeySignature
  showRoman: boolean
  beatsPerBar: number
  isDragging?: boolean
}

export default function ChordTile({ chord, sectionId, sectionKey, showRoman, beatsPerBar, isDragging }: Props) {
  const [editing, setEditing] = useState(false)
  const [anchorRect, setAnchorRect] = useState<DOMRect>()
  const tileRef = useRef<HTMLDivElement>(null)

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: chord.id })
  const style = { transform: CSS.Transform.toString(transform), transition }

  const tag = functionTag(chord, sectionKey)
  const roman = romanNumeral(chord, sectionKey)
  const symbol = chordSymbol(chord)
  // Width proportional to duration
  const minW = 56
  const w = Math.max(minW, (chord.durationBeats / beatsPerBar) * 90)

  function openEditor(e: React.MouseEvent) {
    e.stopPropagation()
    setAnchorRect(tileRef.current?.getBoundingClientRect())
    setEditing(true)
  }

  return (
    <>
      <div
        ref={(node) => { setNodeRef(node); (tileRef as any).current = node }}
        style={{ ...style, width: w, opacity: isDragging ? 0.4 : 1 }}
        className={`relative flex flex-col items-center justify-center rounded border cursor-pointer select-none transition-colors shrink-0
          ${TAG_STYLES[tag]} hover:brightness-110 active:scale-95`}
        {...attributes}
        {...listeners}
        onClick={openEditor}
        title={`${symbol} — ${tag.replace('-', ' ')}`}
      >
        {/* Function indicator dot */}
        {tag !== 'diatonic' && (
          <span className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${TAG_DOT[tag]}`} />
        )}

        <span className="font-semibold text-sm leading-tight px-1 text-center">{symbol}</span>

        {showRoman && (
          <span className={`text-[10px] leading-none mt-0.5 opacity-70 ${tag !== 'diatonic' ? TAG_DOT[tag].replace('bg-', 'text-') : 'text-slate-500'}`}>
            {roman}
          </span>
        )}

        <span className="text-[9px] text-slate-600 mt-0.5">{chord.durationBeats}b</span>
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
