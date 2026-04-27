import { useState } from 'react'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import type { NoteName, Mode } from '../types'
import { MODE_NAMES } from '../theory'

const ALL_NOTES: NoteName[] = ['C','C#','Db','D','D#','Eb','E','F','F#','Gb','G','G#','Ab','A','A#','Bb','B']
const COMMON_MODES: Mode[] = ['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian','harmonic-minor','melodic-minor','major-pentatonic','minor-pentatonic','blues']

const TIME_SIGS = [
  { num: 4, den: 4, label: '4/4' },
  { num: 3, den: 4, label: '3/4' },
  { num: 6, den: 8, label: '6/8' },
  { num: 2, den: 4, label: '2/4' },
  { num: 5, den: 4, label: '5/4' },
  { num: 7, den: 8, label: '7/8' },
]

export default function AppHeader() {
  const {
    songs, song, showRomanNumerals, toggleRomanNumerals,
    updateSong, setShowStarters, setShowExport, setSong, createSong,
    undo, redo, undoStack, redoStack,
  } = useStore(useShallow((s: State) => ({
    songs: s.songs,
    song: s.song(),
    showRomanNumerals: s.showRomanNumerals,
    toggleRomanNumerals: s.toggleRomanNumerals,
    updateSong: s.updateSong,
    setShowStarters: s.setShowStarters,
    setShowExport: s.setShowExport,
    setSong: s.setSong,
    createSong: s.createSong,
    undo: s.undo,
    redo: s.redo,
    undoStack: s.undoStack,
    redoStack: s.redoStack,
  })))

  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(song.name)
  const [showSongList, setShowSongList] = useState(false)
  const [showKeyPicker, setShowKeyPicker] = useState(false)

  function commitName() {
    setEditingName(false)
    if (nameVal.trim()) updateSong({ name: nameVal.trim() })
    else setNameVal(song.name)
  }

  function setKey(tonic: NoteName) {
    updateSong({ key: { ...song.key, tonic } })
    setShowKeyPicker(false)
  }

  function setMode(mode: Mode) {
    updateSong({ key: { ...song.key, mode } })
    setShowKeyPicker(false)
  }

  const ghostBtn: React.CSSProperties = {
    background: 'transparent',
    border: '1px solid #3A332C',
    borderRadius: 4,
    color: '#A39B8C',
    fontSize: 12,
    padding: '3px 10px',
    cursor: 'pointer',
  }

  return (
    <header className="flex items-center gap-3 px-4 h-12 flex-shrink-0"
      style={{ borderBottom: '1px solid #3A332C', background: '#1A1714' }}>

      {/* Wordmark */}
      <div className="flex items-center gap-2 mr-1">
        <div style={{ width: 30, height: 30, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src="/jam-logo.png" alt="Jam" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
        </div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22,
          fontWeight: 700,
          color: '#E8E2D6',
          lineHeight: 1,
          letterSpacing: '-0.01em',
        }}>Jam</span>
      </div>

      <div className="w-px h-4" style={{ background: '#3A332C' }} />

      {/* Song name */}
      <div className="flex items-center gap-1 relative">
        {editingName ? (
          <input
            value={nameVal}
            onChange={e => setNameVal(e.target.value)}
            onBlur={commitName}
            onKeyDown={e => { if (e.key === 'Enter') commitName(); if (e.key === 'Escape') { setEditingName(false); setNameVal(song.name) } }}
            className="bg-transparent outline-none w-40 text-sm"
            style={{ borderBottom: '1px solid #6B47C9', color: '#E8E2D6' }}
            autoFocus
          />
        ) : (
          <button
            className="text-sm font-medium"
            style={{ color: '#E8E2D6' }}
            onDoubleClick={() => { setEditingName(true); setNameVal(song.name) }}
            onClick={() => setShowSongList(v => !v)}
          >
            {song.name} <span style={{ color: '#6B6357', fontSize: 10 }}>▾</span>
          </button>
        )}

        {showSongList && (
          <div className="absolute top-8 left-0 z-50 w-56 rounded-lg shadow-2xl"
            style={{ background: '#221E1A', border: '1px solid #3A332C' }}>
            {songs.map(s => (
              <button
                key={s.id}
                className="block w-full text-left px-3 py-2 text-sm"
                style={{ color: s.id === song.id ? '#6B47C9' : '#A39B8C' }}
                onClick={() => { setSong(s.id); setShowSongList(false) }}
              >{s.name}</button>
            ))}
            <div style={{ borderTop: '1px solid #3A332C' }} />
            <button
              className="block w-full text-left px-3 py-2 text-sm rounded-b-lg"
              style={{ color: '#6B6357' }}
              onClick={() => { createSong(); setShowSongList(false) }}
            >+ New song</button>
          </div>
        )}
      </div>

      <div className="w-px h-4" style={{ background: '#3A332C' }} />

      {/* Key picker */}
      <div className="relative">
        <button
          className="flex items-center gap-1 px-2 py-1 rounded text-sm transition-colors"
          style={{ color: '#E8E2D6' }}
          onClick={() => setShowKeyPicker(v => !v)}
        >
          <span style={{ fontSize: 11, color: '#6B6357' }}>key</span>
          <span className="font-medium">{song.key.tonic}</span>
          <span style={{ fontSize: 11, color: '#A39B8C' }}>{MODE_NAMES[song.key.mode]?.split(' ')[0]}</span>
        </button>

        {showKeyPicker && (
          <div className="absolute top-full left-0 mt-1 z-50 rounded-lg shadow-2xl p-3 w-72"
            style={{ background: '#221E1A', border: '1px solid #3A332C' }}>
            <div className="text-xs mb-2" style={{ color: '#6B6357' }}>Root</div>
            <div className="flex flex-wrap gap-1 mb-3">
              {ALL_NOTES.map(n => (
                <button
                  key={n}
                  className="px-2 py-0.5 rounded text-xs"
                  style={{
                    background: song.key.tonic === n ? '#6B47C9' : '#2A2520',
                    color: song.key.tonic === n ? '#fff' : '#A39B8C',
                    border: `1px solid ${song.key.tonic === n ? '#8B67E9' : '#3A332C'}`,
                  }}
                  onClick={() => setKey(n)}
                >{n}</button>
              ))}
            </div>
            <div className="text-xs mb-2" style={{ color: '#6B6357' }}>Mode</div>
            <div className="flex flex-col gap-1">
              {COMMON_MODES.map(m => (
                <button
                  key={m}
                  className="text-left px-2 py-1 rounded text-xs"
                  style={{
                    background: song.key.mode === m ? '#2A2520' : 'transparent',
                    color: song.key.mode === m ? '#E8E2D6' : '#A39B8C',
                    border: song.key.mode === m ? '1px solid #6B47C9' : '1px solid transparent',
                  }}
                  onClick={() => setMode(m)}
                >{MODE_NAMES[m]}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tempo */}
      <div className="flex items-center gap-1">
        <span style={{ fontSize: 11, color: '#6B6357' }}>♩=</span>
        <input
          type="number" min={40} max={240}
          value={song.tempo}
          onChange={e => updateSong({ tempo: Math.max(40, Math.min(240, +e.target.value)) })}
          className="w-14 rounded px-1.5 py-0.5 text-sm outline-none"
          style={{ background: '#2A2520', border: '1px solid #3A332C', color: '#E8E2D6' }}
        />
      </div>

      {/* Time signature */}
      <div className="flex items-center gap-1">
        <span style={{ fontSize: 11, color: '#6B6357' }}>time</span>
        <select
          value={`${song.timeSignature.num}/${song.timeSignature.den}`}
          onChange={e => {
            const [num, den] = e.target.value.split('/').map(Number)
            updateSong({ timeSignature: { num, den } })
          }}
          className="rounded px-1 py-0.5 text-sm outline-none"
          style={{ background: '#2A2520', border: '1px solid #3A332C', color: '#E8E2D6' }}
        >
          {TIME_SIGS.map(ts => (
            <option key={ts.label} value={ts.label}>{ts.label}</option>
          ))}
        </select>
      </div>

      <div className="flex-1" />

      {/* Undo / Redo */}
      <button
        className="px-2 py-1 text-xs disabled:opacity-30"
        style={{ color: '#6B6357' }}
        onClick={undo} disabled={!undoStack.length} title="Undo (Ctrl+Z)"
      >↩</button>
      <button
        className="px-2 py-1 text-xs disabled:opacity-30"
        style={{ color: '#6B6357' }}
        onClick={redo} disabled={!redoStack.length} title="Redo (Ctrl+Y)"
      >↪</button>

      {/* Numerals toggle — active = purple CTA */}
      <button
        className="px-3 py-1 rounded text-xs font-medium transition-colors"
        style={{
          background: showRomanNumerals ? '#6B47C9' : 'transparent',
          color: showRomanNumerals ? '#fff' : '#A39B8C',
          border: `1px solid ${showRomanNumerals ? '#8B67E9' : '#3A332C'}`,
        }}
        onClick={toggleRomanNumerals}
        title="Toggle Roman numerals"
      >Numerals</button>

      {/* Starters */}
      <button style={ghostBtn} onClick={() => setShowStarters(true)}>Starters</button>

      {/* Export */}
      <button
        style={{ ...ghostBtn, background: '#6B47C9', border: '1px solid #8B67E9', color: '#fff' }}
        onClick={() => setShowExport(true)}
      >Export</button>
    </header>
  )
}
