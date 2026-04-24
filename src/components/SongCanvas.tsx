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
      {/* Drag handle on top */}
      <div {...listeners} className="h-3 w-full flex items-center justify-center cursor-grab opacity-0 hover:opacity-100 transition-opacity">
        <div className="w-8 h-0.5 bg-[#2d3348] rounded-full" />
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

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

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
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-500">
        <div className="text-5xl opacity-20">♩</div>
        <p className="text-sm">No sections yet.</p>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-500" onClick={() => addSection('Verse')}>
            + Add section
          </button>
          <button className="px-4 py-2 bg-[#252b3b] text-slate-300 rounded text-sm hover:bg-[#2d3348]" onClick={() => setShowStarters(true)}>
            Browse starters
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden px-4 py-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={song.sections.map(s => s.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-3 h-full items-start">
            {song.sections.map(section => (
              <SortableSectionWrapper
                key={section.id}
                section={section}
                sectionKey={sectionKey(section.id)}
                isFocused={section.id === focusedSectionId}
              />
            ))}

            {/* Add section dropdown */}
            <div className="flex-shrink-0 mt-3">
              <div className="relative group">
                <button className="h-full min-h-[120px] w-8 flex items-center justify-center border border-dashed border-[#2d3348] rounded-lg text-slate-600 hover:border-indigo-500 hover:text-indigo-400 transition-colors">
                  +
                </button>
                <div className="absolute left-0 top-full mt-1 w-36 bg-[#1e2433] border border-[#2d3348] rounded-lg shadow-xl hidden group-focus-within:block group-hover:block z-20">
                  {SECTION_NAMES.map(name => (
                    <button
                      key={name}
                      className="block w-full text-left px-3 py-1.5 text-xs text-slate-300 hover:bg-[#252b3b] hover:text-white first:rounded-t-lg last:rounded-b-lg"
                      onClick={() => addSection(name)}
                    >{name}</button>
                  ))}
                  <div className="border-t border-[#2d3348]" />
                  <button
                    className="block w-full text-left px-3 py-1.5 text-xs text-slate-300 hover:bg-[#252b3b] hover:text-white rounded-b-lg"
                    onClick={() => addSection('Section')}
                  >Custom…</button>
                </div>
              </div>
            </div>
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
