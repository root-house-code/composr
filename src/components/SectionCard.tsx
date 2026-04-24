import { useState, useRef } from 'react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import type { Section, KeySignature } from '../types'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { parseChord, chordSymbol } from '../theory'
import ChordTile from './ChordTile'

interface Props {
  section: Section
  sectionKey: KeySignature
  isFocused: boolean
}

export default function SectionCard({ section, sectionKey, isFocused }: Props) {
  const {
    showRomanNumerals, addChord, reorderChords, updateSection,
    deleteSection, duplicateSection, setFocusedSection, setMelodySection,
    song,
  } = useStore(useShallow((s: State) => ({
    showRomanNumerals: s.showRomanNumerals,
    addChord: s.addChord,
    reorderChords: s.reorderChords,
    updateSection: s.updateSection,
    deleteSection: s.deleteSection,
    duplicateSection: s.duplicateSection,
    setFocusedSection: s.setFocusedSection,
    setMelodySection: s.setMelodySection,
    song: s.song(),
  })))

  const beatsPerBar = song.timeSignature.num
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [textInput, setTextInput] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(section.name)
  const nameRef = useRef<HTMLInputElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragStart(e: DragStartEvent) {
    setDraggingId(e.active.id as string)
  }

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

  const draggingChord = draggingId ? section.progression.find(c => c.id === draggingId) : null

  return (
    <div
      className={`flex-shrink-0 flex flex-col rounded-lg border transition-colors ${
        isFocused ? 'border-indigo-500/60 bg-[#1a1e2e]' : 'border-[#2d3348] bg-[#161b27]'
      } min-w-[200px] max-w-[500px]`}
      onClick={() => setFocusedSection(section.id)}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2d3348]">
        <div className="flex items-center gap-2 min-w-0">
          {editingName ? (
            <input
              ref={nameRef}
              value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={commitName}
              onKeyDown={e => { if (e.key === 'Enter') commitName(); if (e.key === 'Escape') { setEditingName(false); setNameVal(section.name) } }}
              className="bg-transparent border-b border-indigo-500 text-slate-200 text-sm outline-none w-28"
              autoFocus
            />
          ) : (
            <button
              className="text-sm font-medium text-slate-300 hover:text-white truncate"
              onDoubleClick={() => { setEditingName(true); setTimeout(() => nameRef.current?.select(), 0) }}
            >{section.name}</button>
          )}
          {section.key && (
            <span className="text-[10px] text-indigo-400 bg-indigo-900/30 px-1.5 rounded border border-indigo-700/30">
              {section.key.tonic} {section.key.mode.replace('-', ' ')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            className="text-[11px] text-slate-500 hover:text-indigo-400 px-1"
            title="Melody"
            onClick={e => { e.stopPropagation(); setMelodySection(section.id) }}
          >♩</button>
          <button
            className="text-[11px] text-slate-500 hover:text-slate-300 px-1"
            title="Duplicate section"
            onClick={e => { e.stopPropagation(); duplicateSection(section.id) }}
          >⧉</button>
          <button
            className="text-[11px] text-slate-500 hover:text-red-400 px-1"
            title="Delete section"
            onClick={e => { e.stopPropagation(); deleteSection(section.id) }}
          >✕</button>
        </div>
      </div>

      {/* Chord area */}
      <div className="p-2 flex-1">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <SortableContext items={section.progression.map(c => c.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex flex-wrap gap-1.5 min-h-[48px]">
              {section.progression.map(chord => (
                <ChordTile
                  key={chord.id}
                  chord={chord}
                  sectionId={section.id}
                  sectionKey={sectionKey}
                  showRoman={showRomanNumerals}
                  beatsPerBar={beatsPerBar}
                  isDragging={chord.id === draggingId}
                />
              ))}
              {section.progression.length === 0 && (
                <span className="text-slate-600 text-xs self-center">
                  Type a chord below or drag from palette →
                </span>
              )}
            </div>
          </SortableContext>
          <DragOverlay>
            {draggingChord && (
              <div className="px-3 py-4 bg-indigo-700 rounded border border-indigo-500 text-white text-sm font-medium shadow-xl">
                {chordSymbol(draggingChord)}
              </div>
            )}
          </DragOverlay>
        </DndContext>

        {/* Text chord entry */}
        <div className="mt-2 flex gap-1">
          <input
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            onKeyDown={handleTextInput}
            placeholder="e.g. Dm7, G/B…"
            className="flex-1 bg-[#0d1117] border border-[#2d3348] rounded px-2 py-1 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-indigo-500"
            onClick={e => e.stopPropagation()}
          />
          <button
            className="px-2 py-1 bg-[#252b3b] rounded text-xs text-slate-400 hover:text-white hover:bg-indigo-600 transition-colors"
            onClick={e => {
              e.stopPropagation()
              const chord = parseChord(textInput)
              if (chord) { addChord(section.id, chord); setTextInput('') }
            }}
          >Add</button>
        </div>
      </div>

      {/* Melody ribbon — show condensed if melody exists */}
      {section.melody.length > 0 && (
        <div className="px-2 pb-1.5 flex gap-0.5 overflow-x-auto">
          {section.melody.slice(0, 16).map(n => (
            <div key={n.id} className="w-1.5 h-3 bg-indigo-500/60 rounded-sm flex-shrink-0" style={{ opacity: 0.4 + (n.pitch - 36) / 48 * 0.6 }} />
          ))}
          {section.melody.length > 16 && <span className="text-[10px] text-slate-600 self-end">…</span>}
        </div>
      )}
    </div>
  )
}
