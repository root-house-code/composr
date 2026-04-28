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
        {/* Left sidebar: Circle of Fifths + Mode Wheel */}
        <div className="w-72 flex flex-col border-r overflow-hidden flex-shrink-0" style={{ borderColor: '#3A332C' }}>
          <div className="flex-shrink-0 overflow-hidden" style={{ height: 280 }}>
            <CircleOfFifths />
          </div>
          <div className="flex-1 border-t overflow-hidden min-h-0" style={{ borderColor: '#3A332C' }}>
            <ModeWheel />
          </div>
        </div>

        {/* Main: Song Canvas + Chord Palette / What Comes Next + theory tools */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <SongCanvas />
          </div>

          {/* Chord Palette + What Comes Next — side by side, linked height */}
          <div className="flex border-t flex-shrink-0" style={{ borderColor: '#3A332C', height: 160 }}>
            <div className="flex-shrink-0 border-r overflow-hidden h-full" style={{ borderColor: '#3A332C' }}>
              <ChordPalette />
            </div>
            <div className="flex-1 overflow-hidden h-full">
              <SuggestionPanel />
            </div>
          </div>

          {/* Theory tools — fixed height */}
          <div className="flex border-t flex-shrink-0" style={{ borderColor: '#3A332C', height: 200 }}>
            <div className="flex-shrink-0 overflow-hidden border-r h-full" style={{ borderColor: '#3A332C', width: 760 }}>
              <Fretboard />
            </div>
            <div className="overflow-hidden flex-shrink-0 h-full" style={{ width: 410 }}>
              <PianoKeyboard />
            </div>
          </div>
        </div>
      </div>

      {showStarters  && <StartersLibrary />}
      {showExport    && <ExportDialog />}
      {melodySection && <MelodySketchpad />}
    </div>
  )
}
