import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone, midiToNote, chordTones } from '../theory'
import type { MelodyNote } from '../types'

const MIDI_MIN = 48, MIDI_MAX = 84  // C3–C6
const CELL_W = 24, CELL_H = 12
const TOTAL_NOTES = MIDI_MAX - MIDI_MIN + 1

export default function MelodySketchpad() {
  const { song, melodySection, sectionKey, addMelodyNote, deleteMelodyNote, setMelodySection } = useStore(useShallow((s: State) => ({
    song: s.song(),
    melodySection: s.melodySection,
    sectionKey: s.sectionKey,
    addMelodyNote: s.addMelodyNote,
    deleteMelodyNote: s.deleteMelodyNote,
    setMelodySection: s.setMelodySection,
  })))

  const section = song.sections.find(s => s.id === melodySection)
  if (!section) return null

  const key = sectionKey(section.id)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)

  const beatsPerBar = song.timeSignature.num
  const totalBars = Math.max(4, section.lengthInBars, Math.ceil((section.progression.reduce((s, c) => s + c.durationBeats, 0) || 4) / beatsPerBar))
  const totalBeats = totalBars * beatsPerBar
  const BEAT_W = CELL_W

  function getChordsAtBeat(beat: number) {
    let elapsed = 0
    for (const chord of section!.progression) {
      if (beat >= elapsed && beat < elapsed + chord.durationBeats) return chord
      elapsed += chord.durationBeats
    }
    return null
  }

  const chordToneCache = new Map<string, Set<number>>()
  for (let beat = 0; beat < totalBeats; beat++) {
    const chord = getChordsAtBeat(beat)
    if (chord) {
      const k = chord.id
      if (!chordToneCache.has(k)) chordToneCache.set(k, new Set(chordTones(chord)))
    }
  }

  function handleCellClick(midi: number, beat: number) {
    const existing = section!.melody.find(n => n.pitch === midi && n.startBeat === beat)
    if (existing) {
      deleteMelodyNote(section!.id, existing.id)
    } else {
      const note: MelodyNote = { id: uuidv4(), pitch: midi, startBeat: beat, durationBeats: 1 }
      addMelodyNote(section!.id, note)
    }
  }

  const pitchLabel = (midi: number) => {
    const { note, octave } = midiToNote(midi)
    return midi % 12 === 0 ? `C${octave}` : (noteToSemitone(note) === tonicSemi ? note : '')
  }

  // Suggest motif
  function suggestMotif() {
    const motif: MelodyNote[] = []
    const scaleArr = scale.slice(0, 5)
    for (let i = 0; i < 4; i++) {
      const scaleNote = scaleArr[Math.floor(Math.random() * scaleArr.length)]
      const semi = noteToSemitone(scaleNote)
      const midi = MIDI_MIN + ((semi - MIDI_MIN % 12) + 12) % 12 + 12
      motif.push({ id: uuidv4(), pitch: Math.min(Math.max(midi, MIDI_MIN), MIDI_MAX), startBeat: i, durationBeats: 1 })
    }
    motif.forEach(n => addMelodyNote(section!.id, n))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-4xl mx-4 bg-[#1e2433] border border-[#2d3348] rounded-xl shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#2d3348] flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-200">Melody — {section.name}</h2>
            <span className="text-xs text-slate-500">{key.tonic} {key.mode.replace('-', ' ')}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="px-3 py-1 rounded bg-indigo-600/30 border border-indigo-600/40 text-xs text-indigo-300 hover:bg-indigo-600/50"
              onClick={suggestMotif}
            >Suggest motif</button>
            <button onClick={() => setMelodySection(null)} className="text-slate-500 hover:text-slate-300 text-xl">✕</button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-2">
          <div className="flex">
            {/* Pitch labels */}
            <div className="flex-shrink-0 w-10">
              <div className="h-6" />
              {Array.from({ length: TOTAL_NOTES }, (_, i) => {
                const midi = MIDI_MAX - i
                const semi = midi % 12
                const isBlack = [1, 3, 6, 8, 10].includes(semi)
                const label = pitchLabel(midi)
                return (
                  <div
                    key={midi}
                    style={{ height: CELL_H }}
                    className={`flex items-center justify-end pr-1 text-[9px] ${isBlack ? 'text-slate-600' : label ? 'text-slate-400' : 'text-slate-700'}`}
                  >{label}</div>
                )
              })}
            </div>

            {/* Grid */}
            <div className="overflow-x-auto">
              {/* Beat header */}
              <div className="flex" style={{ height: 24 }}>
                {Array.from({ length: totalBeats }, (_, beat) => (
                  <div key={beat} style={{ width: BEAT_W, minWidth: BEAT_W }}
                    className={`flex-shrink-0 flex items-center justify-center text-[9px] border-r border-[#1a1e2e] ${beat % beatsPerBar === 0 ? 'text-slate-500' : 'text-slate-700'}`}>
                    {beat % beatsPerBar === 0 ? `${Math.floor(beat / beatsPerBar) + 1}` : '·'}
                  </div>
                ))}
              </div>

              {/* Piano roll cells */}
              {Array.from({ length: TOTAL_NOTES }, (_, i) => {
                const midi = MIDI_MAX - i
                const semi = midi % 12
                const inScale = scaleSemis.has(semi)
                const isTonic = semi === tonicSemi
                const isBlack = [1, 3, 6, 8, 10].includes(semi)
                const rowNotes = section.melody.filter(n => n.pitch === midi)

                return (
                  <div key={midi} className="flex" style={{ height: CELL_H }}>
                    {Array.from({ length: totalBeats }, (_, beat) => {
                      const hasNote = rowNotes.some(n => n.startBeat === beat)
                      const chord = getChordsAtBeat(beat)
                      const isChordTone = chord ? chordToneCache.get(chord.id)?.has(semi) : false
                      const isBarLine = beat % beatsPerBar === 0

                      const bg = hasNote
                        ? (isTonic ? '#4f46e5' : '#6366f1')
                        : isTonic && inScale ? '#1e1b4b'
                        : inScale ? (isChordTone ? '#1e3a5f' : '#161b27')
                        : isBlack ? '#0a0d14' : '#0d1117'

                      return (
                        <div
                          key={beat}
                          style={{ width: BEAT_W, minWidth: BEAT_W, height: CELL_H, background: bg }}
                          className={`flex-shrink-0 border-r cursor-pointer hover:opacity-80 transition-opacity ${isBarLine ? 'border-[#2d3348]' : 'border-[#161b27]'} ${i < TOTAL_NOTES - 1 ? 'border-b border-[#161b27]' : ''}`}
                          onClick={() => handleCellClick(midi, beat)}
                        />
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
