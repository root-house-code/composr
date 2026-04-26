import { useState, useRef, useEffect } from 'react'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import SectionCard from './SectionCard'
import type { Section, KeySignature } from '../types'

function SortableSectionWrapper({ section, sectionKey, isFocused }: { section: Section; sectionKey: KeySignature; isFocused: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id })
  const style = { transform: CSS.Transform.toString(transform), transition }
  return (
    <div ref={setNodeRef} style={style} {...attributes} className="flex-shrink-0">
      <div {...listeners} className="h-3 w-full flex items-center justify-center cursor-grab opacity-0 hover:opacity-100 transition-opacity">
        <div className="w-8 h-0.5 rounded-full" style={{ background: '#3A332C' }} />
      </div>
      <SectionCard section={section} sectionKey={sectionKey} isFocused={isFocused} />
    </div>
  )
}

export default function SongCanvas() {
  const { song, sectionKey, focusedSectionId, addSection, reorderSections, setShowStarters } = useStore(useShallow((s: State) => ({
    song: s.song(),
    sectionKey: s.sectionKey,
    focusedSectionId: s.focusedSectionId,
    addSection: s.addSection,
    reorderSections: s.reorderSections,
    setShowStarters: s.setShowStarters,
  })))

  const [zoom, setZoom] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        setZoom(prev => Math.min(2, Math.max(0.5, prev - e.deltaY * 0.001)))
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const from = song.sections.findIndex(s => s.id === active.id)
    const to   = song.sections.findIndex(s => s.id === over.id)
    if (from !== -1 && to !== -1) reorderSections(from, to)
  }

  const SECTION_NAMES = ['Verse','Chorus','Bridge','Pre-Chorus','Intro','Outro','Solo','Interlude']

  if (song.sections.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4" style={{ color: '#A39B8C' }}>
        <div className="text-5xl" style={{ opacity: 0.15 }}>♩</div>
        <p className="text-sm">No sections yet.</p>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 rounded text-sm font-medium"
            style={{ background: '#6B47C9', color: '#fff', border: '1px solid #8B67E9' }}
            onClick={() => addSection('Verse')}>
            + Add section
          </button>
          <button
            className="px-4 py-2 rounded text-sm"
            style={{ background: '#221E1A', color: '#A39B8C', border: '1px solid #3A332C' }}
            onClick={() => setShowStarters(true)}>
            Browse starters
          </button>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-x-auto overflow-y-hidden px-4 py-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={song.sections.map(s => s.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-8 h-full items-start" style={zoom !== 1 ? { zoom } : undefined}>
            {song.sections.map(section => (
              <SortableSectionWrapper
                key={section.id}
                section={section}
                sectionKey={sectionKey(section.id)}
                isFocused={section.id === focusedSectionId}
              />
            ))}

            <div className="flex-shrink-0 mt-3">
              <div className="relative group">
                <button className="h-full min-h-[120px] w-8 flex items-center justify-center border border-dashed rounded-lg transition-colors"
                  style={{ borderColor: '#3A332C', color: '#6B6357' }}>
                  +
                </button>
                <div className="absolute left-0 top-full mt-1 w-36 rounded-lg shadow-2xl hidden group-focus-within:block group-hover:block z-20"
                  style={{ background: '#221E1A', border: '1px solid #3A332C' }}>
                  {SECTION_NAMES.map(name => (
                    <button key={name}
                      className="block w-full text-left px-3 py-1.5 text-xs first:rounded-t-lg last:rounded-b-lg"
                      style={{ color: '#E8E2D6' }}
                      onClick={() => addSection(name)}
                    >{name}</button>
                  ))}
                  <div className="border-t" style={{ borderColor: '#3A332C' }} />
                  <button className="block w-full text-left px-3 py-1.5 text-xs rounded-b-lg"
                    style={{ color: '#A39B8C' }} onClick={() => addSection('Section')}>Custom…</button>
                </div>
              </div>
            </div>

            {zoom !== 1 && (
              <div className="flex-shrink-0 self-start mt-1 text-[10px] px-1" style={{ color: '#6B6357' }}>
                {Math.round(zoom * 100)}%
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
