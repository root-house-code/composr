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
import { parseChord, chordSymbol, noteToSemitone } from '../theory'
import { guitarVoicings, pianoVoicings } from '../theory/voicings'
import { useHighlight, chordIsRelated } from '../store/highlight'
import ChordTile from './ChordTile'
import GuitarDiagram from './GuitarDiagram'
import PianoDiagram from './PianoDiagram'
import InlineMelody, { MELODY_CELL_W, MELODY_PITCH_W } from './InlineMelody'

export const BEAT_W = MELODY_CELL_W    // 28px — single source of truth for beat width
const PITCH_W = MELODY_PITCH_W         // 28px — pitch-label column, aligns chord tiles with melody grid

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
  beatsPerBar: number
  onCycleGuitar: (delta: number, total: number) => void
  onCyclePiano: (delta: number, total: number) => void
  onResizeEnd: (newBeats: number) => void
}

function SortableChordColumn({
  chord, sectionId, sectionKey, showRoman, isDragging,
  guitarIdx, pianoIdx, beatsPerBar,
  onCycleGuitar, onCyclePiano, onResizeEnd,
}: ColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: chord.id })
  const { source, chordRoot, chordQuality } = useHighlight()
  const [resizeBeats, setResizeBeats] = useState<number | null>(null)

  const displayBeats = resizeBeats ?? chord.durationBeats
  const colW = Math.max(BEAT_W, displayBeats * BEAT_W)
  const showDiagrams = colW >= SHOW_DIAGRAM_AT
  const showCycles = colW >= SHOW_CYCLES_AT

  const rootSemi = noteToSemitone(chord.root)
  const isHlit = chordIsRelated(source, chordRoot, chordQuality, rootSemi, chord.quality)

  const gVoicings = guitarVoicings(chord.root, chord.quality)
  const pVoicings = pianoVoicings(chord)
  const gFrets = gVoicings[guitarIdx % gVoicings.length]
  const pSemis = pVoicings[pianoIdx % pVoicings.length]

  const btnCls = "w-3.5 h-3.5 flex items-center justify-center text-[10px] rounded flex-shrink-0 hover:brightness-125"

  function handleResizeStart(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startBeats = chord.durationBeats

    function onMove(me: PointerEvent) {
      const dx = me.clientX - startX
      const raw = startBeats + dx / BEAT_W
      // Snap to nearest beat, with extra pull toward measure boundaries when within 0.3 beats
      const nearestBeat = Math.max(1, Math.round(raw))
      const nearestMeasure = Math.max(1, Math.round(raw / beatsPerBar) * beatsPerBar)
      const newBeats = Math.abs(raw - nearestMeasure) < 0.3 ? nearestMeasure : nearestBeat
      setResizeBeats(newBeats)
    }

    function onUp(ue: PointerEvent) {
      const dx = ue.clientX - startX
      const raw = startBeats + dx / BEAT_W
      const nearestBeat = Math.max(1, Math.round(raw))
      const nearestMeasure = Math.max(1, Math.round(raw / beatsPerBar) * beatsPerBar)
      const newBeats = Math.abs(raw - nearestMeasure) < 0.3 ? nearestMeasure : nearestBeat
      onResizeEnd(newBeats)
      setResizeBeats(null)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  // Highlight which beat-fraction this chord ends on
  const isOnMeasureBoundary = displayBeats % beatsPerBar === 0

  return (
    <div ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform), transition,
        opacity: isDragging ? 0.4 : 1,
        width: colW, minWidth: colW,
        // Measure-aligned chords get a slightly more visible right border
        borderRight: `1px solid ${isOnMeasureBoundary ? '#6B6357' : '#3A332C'}`,
        background: isHlit ? 'rgba(107,71,201,0.04)' : undefined,
        position: 'relative',
      }}
      className="flex flex-col items-center flex-shrink-0 gap-0.5 transition-[background]">

      {/* DnD drag handle */}
      <div {...listeners} {...attributes}
        className="w-full h-1 flex items-center justify-center cursor-grab active:cursor-grabbing flex-shrink-0">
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

      {/* Beat count badge during resize */}
      {resizeBeats !== null && (
        <div className="absolute bottom-1 right-1.5 pointer-events-none" style={{
          fontSize: 8, lineHeight: 1,
          color: isOnMeasureBoundary ? '#6B47C9' : '#A39B8C',
          fontFamily: 'var(--font-mono)',
        }}>
          {resizeBeats}b
        </div>
      )}

      {/* Resize handle — right edge */}
      <div
        className="absolute right-0 top-0 bottom-0 group/rh"
        style={{ width: 8, cursor: 'ew-resize', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onPointerDown={handleResizeStart}
        onClick={e => e.stopPropagation()}
      >
        <div className="opacity-0 group-hover/rh:opacity-100 transition-opacity"
          style={{ width: 2, height: 24, borderRadius: 1, background: '#6B47C9' }} />
      </div>
    </div>
  )
}

export default function SectionCard({ section, sectionKey, isFocused }: Props) {
  const {
    showRomanNumerals, addChord, updateChord, reorderChords, updateSection,
    deleteSection, duplicateSection, setFocusedSection, beatsPerBar,
  } = useStore(useShallow((s: State) => ({
    showRomanNumerals: s.showRomanNumerals,
    addChord: s.addChord,
    updateChord: s.updateChord,
    reorderChords: s.reorderChords,
    updateSection: s.updateSection,
    deleteSection: s.deleteSection,
    duplicateSection: s.duplicateSection,
    setFocusedSection: s.setFocusedSection,
    beatsPerBar: s.song().timeSignature.num,
  })))

  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [textInput, setTextInput] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(section.name)
  const [voicingMap, setVoicingMap] = useState<Record<string, { g: number; p: number }>>({})
  const nameRef = useRef<HTMLInputElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  // Grid dimensions
  const measureW = beatsPerBar * BEAT_W
  const totalBeatsUsed = section.progression.reduce((sum, c) => sum + c.durationBeats, 0) || beatsPerBar
  const totalBars = Math.ceil(totalBeatsUsed / beatsPerBar)

  // CSS background grid: beat lines (subtle) + measure lines (pronounced)
  const gridBgStyle: React.CSSProperties = {
    backgroundImage: [
      `repeating-linear-gradient(90deg, transparent 0px, transparent ${measureW - 1}px, rgba(255,255,255,0.12) ${measureW - 1}px, rgba(255,255,255,0.12) ${measureW}px)`,
      `repeating-linear-gradient(90deg, transparent 0px, transparent ${BEAT_W - 1}px, rgba(255,255,255,0.04) ${BEAT_W - 1}px, rgba(255,255,255,0.04) ${BEAT_W}px)`,
    ].join(','),
    backgroundPosition: `${PITCH_W}px 0, ${PITCH_W}px 0`,
  }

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
      <div className="flex items-center gap-2 px-3 py-2" style={{ borderBottom: '1px solid #3A332C' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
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
        </div>

        <div className="flex items-center gap-1 ml-auto flex-shrink-0">
          <input value={textInput} onChange={e => setTextInput(e.target.value)}
            onKeyDown={handleTextInput} placeholder="Add a chord"
            className="rounded px-2 py-0.5 text-xs outline-none"
            style={{
              width: 110, background: '#2A2520', border: '1px solid #3A332C',
              color: '#E8E2D6', caretColor: '#6B47C9', fontFamily: 'var(--font-mono)',
            }}
          />
          <button className="px-2 py-0.5 rounded text-xs font-medium flex-shrink-0"
            style={{ background: '#6B47C9', color: '#fff', border: '1px solid #8B67E9' }}
            onClick={doAddChord}>Add</button>
          <div className="w-px h-3 flex-shrink-0" style={{ background: '#3A332C' }} />
          <button className="text-[11px] px-1 transition-colors" style={{ color: '#6B6357' }}
            title="Duplicate section"
            onClick={e => { e.stopPropagation(); duplicateSection(section.id) }}>⧉</button>
          <button className="text-[11px] px-1 transition-colors hover:text-red-400" style={{ color: '#6B6357' }}
            title="Delete section"
            onClick={e => { e.stopPropagation(); deleteSection(section.id) }}>✕</button>
        </div>
      </div>

      {/* Scrollable grid: bar ruler + chord tiles + melody */}
      <div className="overflow-x-auto">
        <DndContext sensors={sensors} collisionDetection={closestCenter}
          onDragStart={handleDragStart} onDragEnd={handleDragEnd}>

          {/* Bar ruler — aligns with chord tiles and melody grid */}
          <div className="flex min-w-max" style={{ borderBottom: '1px solid #3A332C', ...gridBgStyle }}>
            <div style={{ width: PITCH_W, flexShrink: 0 }} />
            {Array.from({ length: totalBars }, (_, bar) => (
              <div key={bar} style={{
                width: measureW, minWidth: measureW, flexShrink: 0,
                fontSize: 9, paddingLeft: 4, paddingTop: 2, paddingBottom: 2,
                color: '#6B6357',
                borderRight: '1px solid #3A332C',
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.2,
              }}>
                {bar + 1}
              </div>
            ))}
          </div>

          {/* Chord tile row */}
          <div className="flex min-w-max py-2" style={gridBgStyle}>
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
                    beatsPerBar={beatsPerBar}
                    onCycleGuitar={(d, t) => cycleGuitar(chord.id, d, t)}
                    onCyclePiano={(d, t) => cyclePiano(chord.id, d, t)}
                    onResizeEnd={(newBeats) => updateChord(section.id, chord.id, { durationBeats: newBeats })}
                  />
                ))}
                {section.progression.length === 0 && (
                  <span className="text-xs self-center px-2" style={{ color: '#6B6357' }}>
                    Type a chord in the header or drag from the palette →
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
