import { useEffect } from 'react'
import { useStore } from './store'
import type { State } from './store'
import { useShallow } from 'zustand/react/shallow'
import AppHeader from './components/AppHeader'
import SongCanvas from './components/SongCanvas'
import ChordPalette from './components/ChordPalette'
import SuggestionPanel from './components/SuggestionPanel'
import CircleOfFifths from './components/CircleOfFifths'
import Fretboard from './components/Fretboard'
import PianoKeyboard from './components/PianoKeyboard'
import ModeWheel from './components/ModeWheel'
import StartersLibrary from './components/StartersLibrary'
import ExportDialog from './components/ExportDialog'
import MelodySketchpad from './components/MelodySketchpad'

export default function App() {
  const { showStarters, showExport, melodySection, undo, redo } = useStore(useShallow((s: State) => ({
    showStarters: s.showStarters,
    showExport: s.showExport,
    melodySection: s.melodySection,
    undo: s.undo,
    redo: s.redo,
  })))

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo() }
        if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) { e.preventDefault(); redo() }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [undo, redo])

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: 'var(--bg-canvas)', color: 'var(--ink-primary)' }}>
      <AppHeader />

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left sidebar: Chord Palette + Piano + Mode Wheel */}
        <div className="w-72 flex flex-col border-r overflow-hidden flex-shrink-0" style={{ borderColor: '#3A332C' }}>
          <div className="flex-shrink-0 overflow-hidden">
            <ChordPalette />
          </div>
          <div className="flex-shrink-0 border-t overflow-hidden" style={{ borderColor: '#3A332C' }}>
            <PianoKeyboard />
          </div>
          <div className="flex-1 border-t overflow-hidden min-h-0" style={{ borderColor: '#3A332C' }}>
            <ModeWheel />
          </div>
        </div>

        {/* Main: Song Canvas (flex-1) + theory tools row (flex-1) — each gets ~half height */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <SongCanvas />
          </div>

          {/* Theory tools — Fretboard left, Circle right */}
          <div className="flex border-t flex-1 min-h-0" style={{ borderColor: '#3A332C' }}>
            <div className="flex-1 overflow-hidden border-r min-h-0" style={{ borderColor: '#3A332C' }}>
              <Fretboard />
            </div>
            <div className="overflow-hidden flex-shrink-0" style={{ width: 260 }}>
              <CircleOfFifths />
            </div>
          </div>
        </div>

        {/* Right sidebar: What Comes Next — top half only, theory tools fill below */}
        <div className="w-80 flex flex-col border-l overflow-hidden flex-shrink-0"
          style={{ borderColor: '#3A332C', height: '50%', alignSelf: 'flex-start' }}>
          <div className="flex-1 overflow-hidden min-h-0">
            <SuggestionPanel />
          </div>
        </div>
      </div>

      {showStarters  && <StartersLibrary />}
      {showExport    && <ExportDialog />}
      {melodySection && <MelodySketchpad />}
    </div>
  )
}
