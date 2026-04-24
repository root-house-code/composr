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

const TABS = [
  { id: 'circle',   label: 'Circle of 5ths' },
  { id: 'fretboard',label: 'Fretboard' },
  { id: 'piano',    label: 'Piano' },
  { id: 'mode',     label: 'Mode Wheel' },
] as const

export default function App() {
  const { toolTab, setToolTab, showStarters, showExport, melodySection, undo, redo } = useStore(useShallow((s: State) => ({
    toolTab: s.toolTab,
    setToolTab: s.setToolTab,
    showStarters: s.showStarters,
    showExport: s.showExport,
    melodySection: s.melodySection,
    undo: s.undo,
    redo: s.redo,
  })))

  // Keyboard shortcuts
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
    <div className="flex flex-col h-full bg-[#0d1117] text-slate-200 select-none overflow-hidden">
      <AppHeader />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Center: Song Canvas */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          {/* Song canvas area */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <SongCanvas />
          </div>

          {/* Theory tools strip */}
          <div className="flex flex-col border-t border-[#2d3348] bg-[#0d1117]" style={{ height: 300 }}>
            {/* Tabs */}
            <div className="flex border-b border-[#2d3348] flex-shrink-0">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  className={`px-4 py-2 text-xs font-medium transition-colors border-b-2 -mb-px ${
                    toolTab === tab.id
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                  onClick={() => setToolTab(tab.id)}
                >{tab.label}</button>
              ))}
            </div>
            {/* Tab content */}
            <div className="flex-1 overflow-hidden">
              {toolTab === 'circle'    && <CircleOfFifths />}
              {toolTab === 'fretboard' && <Fretboard />}
              {toolTab === 'piano'     && <PianoKeyboard />}
              {toolTab === 'mode'      && <ModeWheel />}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-52 flex flex-col border-l border-[#2d3348] bg-[#0d1117] overflow-hidden flex-shrink-0">
          <div className="flex-1 overflow-y-auto overflow-x-hidden border-b border-[#2d3348]">
            <ChordPalette />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
            <SuggestionPanel />
          </div>
        </div>
      </div>

      {/* Modals */}
      {showStarters  && <StartersLibrary />}
      {showExport    && <ExportDialog />}
      {melodySection && <MelodySketchpad />}
    </div>
  )
}
