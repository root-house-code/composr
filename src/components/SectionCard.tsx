import { useState, useRef } from 'react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Chord, Section, KeySignature } from '../types'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { parseChord, chordSymbol, chordTones } from '../theory'
import { guitarVoicings, pianoVoicings } from '../theory/voicings'
import { useHighlight, hasOverlap } from '../store/highlight'
import ChordTile from './ChordTile'
import GuitarDiagram from './GuitarDiagram'
import PianoDiagram from './PianoDiagram'
import InlineMelody, { MELODY_CELL_W, MELODY_PITCH_W } from './InlineMelody'

const BEAT_W = MELODY_CELL_W
const PITCH_W = MELODY_PITCH_W
const SHOW_DIAGRAM_AT = 80
const SHOW_CYCLES_AT = 108

interface Props {
  section: Section
  sectionKey: KeySignature
  isFocused: boolean
}

interface ColumnProps {
  chord: Chord
  sectionId: string
  sectionKey: KeySignature
  showRoman: boolean
  isDragging: boolean
  guitarIdx: number
  pianoIdx: number
  onCycleGuitar: (delta: number, total: number) => void
  onCyclePiano: (delta: number, total: number) => void
}

function SortableChordColumn({
  chord, sectionId, sectionKey, showRoman, isDragging,
  guitarIdx, pianoIdx, onCycleGuitar, onCyclePiano,
}: ColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: chord.id })
  const { semis: hlSemis } = useHighlight()

  const colW = Math.max(40, chord.durationBeats * BEAT_W)
  const showDiagrams = colW >= SHOW_DIAGRAM_AT
  const showCycles = colW >= SHOW_CYCLES_AT

  const tones = chordTones(chord).map(s => s % 12)
  const isHlit = hasOverlap(hlSemis, tones)

  const gVoicings = guitarVoicings(chord.root, chord.quality)
  const pVoicings = pianoVoicings(chord)
  const gFrets = gVoicings[guitarIdx % gVoicings.length]
  const pSemis = pVoicings[pianoIdx % pVoicings.length]

  const btnCls = "w-3.5 h-3.5 flex items-center justify-center text-[10px] rounded flex-shrink-0 hover:brightness-125"

  return (
    <div ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform), transition,
        opacity: isDragging ? 0.4 : 1,
        width: colW, minWidth: colW,
        borderRight: '1px solid #3A332C',
        background: isHlit ? 'rgba(107,71,201,0.04)' : undefined,
      }}
      className="flex flex-col items-center flex-shrink-0 gap-0.5 transition-[background]">

      <div {...listeners} {...attributes}
        className="w-full h-3 flex items-center justify-center cursor-grab active:cursor-grabbing">
        <div className="w-8 h-px rounded" style={{ background: isHlit ? '#6B47C9' : '#3A332C' }} />
      </div>

      <ChordTile chord={chord} sectionId={sectionId} sectionKey={sectionKey}
        showRoman={showRoman} isDragging={isDragging} />

      {showDiagrams && (
        <>
          <div className="flex items-center gap-0.5 mt-1">
            {showCycles && gVoicings.length > 1 && (
              <button className={btnCls} style={{ color: '#6B6357' }}
                onClick={e => { e.stopPropagation(); onCycleGuitar(-1, gVoicings.length) }}>‹</button>
            )}
            <GuitarDiagram frets={gFrets} />
            {showCycles && gVoicings.length > 1 && (
              <button className={btnCls} style={{ color: '#6B6357' }}
                onClick={e => { e.stopPropagation(); onCycleGuitar(1, gVoicings.length) }}>›</button>
            )}
          </div>

          <div className="flex items-center gap-0.5 mt-0.5">
            {showCycles && pVoicings.length > 1 && (
              <button className={btnCls} style={{ color: '#6B6357' }}
                onClick={e => { e.stopPropagation(); onCyclePiano(-1, pVoicings.length) }}>‹</button>
            )}
            <PianoDiagram semitones={pSemis} />
            {showCycles && pVoicings.length > 1 && (
              <button className={btnCls} style={{ color: '#6B6357' }}
                onClick={e => { e.stopPropagation(); onCyclePiano(1, pVoicings.length) }}>›</button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default function SectionCard({ section, sectionKey, isFocused }: Props) {
  const {
    showRomanNumerals, addChord, reorderChords, updateSection,
    deleteSection, duplicateSection, setFocusedSection,
  } = useStore(useShallow((s: State) => ({
    showRomanNumerals: s.showRomanNumerals,
    addChord: s.addChord,
    reorderChords: s.reorderChords,
    updateSection: s.updateSection,
    deleteSection: s.deleteSection,
    duplicateSection: s.duplicateSection,
    setFocusedSection: s.setFocusedSection,
  })))

  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [textInput, setTextInput] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(section.name)
  const [voicingMap, setVoicingMap] = useState<Record<string, { g: number; p: number }>>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragStart(e: DragStartEvent) { setDraggingId(e.active.id as string) }
  function handleDragEnd(e: DragEndEvent) {
    setDraggingId(null)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = section.progression.findIndex(c => c.id === active.id)
    const to   = section.progression.findIndex(c => c.id === over.id)
    if (from !== -1 && to !== -1) reorderChords(section.id, from, to)
  }

  function handleTextInput(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      const chord = parseChord(textInput)
      if (chord) { addChord(section.id, chord); setTextInput('') }
    }
  }

  function commitName() {
    setEditingName(false)
    if (nameVal.trim()) updateSection(section.id, { name: nameVal.trim() })
    else setNameVal(section.name)
  }

  function cycleGuitar(chordId: string, delta: number, total: number) {
    setVoicingMap(prev => {
      const cur = prev[chordId]?.g ?? 0
      return { ...prev, [chordId]: { ...(prev[chordId] ?? { p: 0 }), g: (cur + delta + total) % total } }
    })
  }
  function cyclePiano(chordId: string, delta: number, total: number) {
    setVoicingMap(prev => {
      const cur = prev[chordId]?.p ?? 0
      return { ...prev, [chordId]: { ...(prev[chordId] ?? { g: 0 }), p: (cur + delta + total) % total } }
    })
  }

  const draggingChord = draggingId ? section.progression.find(c => c.id === draggingId) : null

  function doAddChord() {
    const chord = parseChord(textInput)
    if (chord) { addChord(section.id, chord); setTextInput('') }
  }

  return (
    <div
      className="flex-shrink-0 flex flex-col transition-colors"
      style={{
        boxShadow: isFocused ? 'inset 2px 0 0 #6B47C9' : undefined,
      }}
      onClick={() => setFocusedSection(section.id)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2" style={{ borderBottom: '1px solid #3A332C' }}>
        <div className="flex items-center gap-2 min-w-0">
          {editingName ? (
            <input ref={nameRef} value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={commitName}
              onKeyDown={e => {
                if (e.key === 'Enter') commitName()
                if (e.key === 'Escape') { setEditingName(false); setNameVal(section.name) }
              }}
              className="bg-transparent outline-none w-28"
              style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, borderBottom: '1px solid #6B47C9', color: '#E8E2D6' }}
              autoFocus
            />
          ) : (
            <button
              style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, color: '#E8E2D6', lineHeight: 1.3 }}
              className="truncate"
              onDoubleClick={() => { setEditingName(true); setTimeout(() => nameRef.current?.select(), 0) }}
            >{section.name}</button>
          )}
          {section.key && (
            <span style={{
              fontSize: 10,
              padding: '2px 7px',
              borderRadius: 99,
              color: '#A39B8C',
              background: '#2A2520',
              border: '1px solid #3A332C',
              lineHeight: 1.4,
            }}>
              {section.key.tonic} {section.key.mode.replace('-', ' ')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button className="text-[11px] px-1 transition-colors"
            style={{ color: '#6B6357' }}
            title="Duplicate section"
            onClick={e => { e.stopPropagation(); duplicateSection(section.id) }}>⧉</button>
          <button className="text-[11px] px-1 transition-colors hover:text-red-400"
            style={{ color: '#6B6357' }}
            title="Delete section"
            onClick={e => { e.stopPropagation(); deleteSection(section.id) }}>✕</button>
        </div>
      </div>

      {/* Chord search */}
      <div className="flex gap-1 px-2 py-1.5" style={{ borderBottom: '1px solid #3A332C' }}
        onClick={e => e.stopPropagation()}>
        <input value={textInput} onChange={e => setTextInput(e.target.value)}
          onKeyDown={handleTextInput} placeholder="e.g. Dm7, G/B…"
          className="flex-1 rounded px-2 py-1 text-xs outline-none"
          style={{
            background: '#2A2520', border: '1px solid #3A332C',
            color: '#E8E2D6', caretColor: '#6B47C9',
            fontFamily: 'var(--font-mono)',
          }}
        />
        <button className="px-3 py-1 rounded text-xs font-medium transition-colors"
          style={{ background: '#6B47C9', color: '#fff', border: '1px solid #8B67E9' }}
          onClick={doAddChord}>Add</button>
      </div>

      {/* Scroll container: chord columns + melody */}
      <div className="overflow-x-auto">
        <DndContext sensors={sensors} collisionDetection={closestCenter}
          onDragStart={handleDragStart} onDragEnd={handleDragEnd}>

          <div className="flex min-w-max pt-2 pb-1">
            <div className="flex-shrink-0" style={{ width: PITCH_W }} />
            <SortableContext items={section.progression.map(c => c.id)} strategy={horizontalListSortingStrategy}>
              <div className="flex min-w-max min-h-[48px]">
                {section.progression.map(chord => (
                  <SortableChordColumn
                    key={chord.id} chord={chord}
                    sectionId={section.id} sectionKey={sectionKey}
                    showRoman={showRomanNumerals}
                    isDragging={chord.id === draggingId}
                    guitarIdx={voicingMap[chord.id]?.g ?? 0}
                    pianoIdx={voicingMap[chord.id]?.p ?? 0}
                    onCycleGuitar={(d, t) => cycleGuitar(chord.id, d, t)}
                    onCyclePiano={(d, t) => cyclePiano(chord.id, d, t)}
                  />
                ))}
                {section.progression.length === 0 && (
                  <span className="text-xs self-center px-2" style={{ color: '#6B6357' }}>
                    Type a chord above →
                  </span>
                )}
              </div>
            </SortableContext>
          </div>

          <DragOverlay>
            {draggingChord && (
              <div className="px-3 py-4 rounded shadow-xl"
                style={{
                  background: '#2A2520', border: '1px solid #6B47C9', color: '#E8E2D6',
                  fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 500,
                }}>
                {chordSymbol(draggingChord)}
              </div>
            )}
          </DragOverlay>
        </DndContext>

        <InlineMelody sectionId={section.id} />
      </div>
    </div>
  )
}
