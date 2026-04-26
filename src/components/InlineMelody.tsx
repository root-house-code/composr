import { v4 as uuidv4 } from 'uuid'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { scaleNotes, noteToSemitone, midiToNote, chordTones } from '../theory'
import type { MelodyNote } from '../types'

export const MELODY_CELL_W = 28   // shared with SectionCard for beat alignment
export const MELODY_PITCH_W = 28  // pitch label column width

const MIDI_MIN = 60, MIDI_MAX = 83   // C4–B5, 24 notes
const CELL_H = 8
const TOTAL_NOTES = MIDI_MAX - MIDI_MIN + 1

interface Props { sectionId: string }

export default function InlineMelody({ sectionId }: Props) {
  const { song, sectionKey, addMelodyNote, deleteMelodyNote } = useStore(useShallow((s: State) => ({
    song: s.song(),
    sectionKey: s.sectionKey,
    addMelodyNote: s.addMelodyNote,
    deleteMelodyNote: s.deleteMelodyNote,
  })))

  const section = song.sections.find(s => s.id === sectionId)
  if (!section) return null

  const key = sectionKey(sectionId)
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tonicSemi = noteToSemitone(key.tonic)
  const beatsPerBar = song.timeSignature.num

  const totalBars = Math.max(4, section.lengthInBars,
    Math.ceil((section.progression.reduce((s, c) => s + c.durationBeats, 0) || 4) / beatsPerBar))
  const totalBeats = totalBars * beatsPerBar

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
    if (chord && !chordToneCache.has(chord.id))
      chordToneCache.set(chord.id, new Set(chordTones(chord)))
  }

  function handleCellClick(midi: number, beat: number) {
    const existing = section!.melody.find(n => n.pitch === midi && n.startBeat === beat)
    if (existing) {
      deleteMelodyNote(section!.id, existing.id)
    } else {
      addMelodyNote(section!.id, { id: uuidv4(), pitch: midi, startBeat: beat, durationBeats: 1 } as MelodyNote)
    }
  }

  function pitchLabel(midi: number): string {
    const { note, octave } = midiToNote(midi)
    if (midi % 12 === 0) return `C${octave}`
    if (noteToSemitone(note) === tonicSemi) return note
    return ''
  }

  function suggestMotif() {
    const arr = scale.slice(0, 5)
    for (let i = 0; i < 4; i++) {
      const scaleNote = arr[Math.floor(Math.random() * arr.length)]
      const semi = noteToSemitone(scaleNote)
      const midi = MIDI_MIN + ((semi - MIDI_MIN % 12) + 12) % 12 + 12
      addMelodyNote(section!.id, { id: uuidv4(), pitch: Math.min(Math.max(midi, MIDI_MIN), MIDI_MAX), startBeat: i, durationBeats: 1 } as MelodyNote)
    }
  }

  const BLACK = [1, 3, 6, 8, 10]

  return (
    <div style={{ borderTop: '1px solid #3A332C' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-2 py-1" style={{ borderBottom: '1px solid #3A332C' }}>
        <span style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6B6357' }}>Melody</span>
        <span className="text-[10px]" style={{ color: '#6B6357' }}>{key.tonic} {key.mode.replace('-',' ')}</span>
        <button className="ml-auto px-2 py-0.5 rounded text-[10px]"
          style={{ background: '#6B47C9', border: '1px solid #8B67E9', color: '#fff' }}
          onClick={suggestMotif}>Suggest motif</button>
        {section.melody.length > 0 && (
          <button className="px-2 py-0.5 rounded text-[10px]" style={{ color: '#6B6357' }}
            onClick={() => section.melody.forEach(n => deleteMelodyNote(section!.id, n.id))}>Clear</button>
        )}
      </div>

      {/* Piano roll — scrolls vertically; horizontal scroll handled by parent */}
      <div style={{ maxHeight: 216, overflowY: 'auto', overflowX: 'visible' }}>
        <div className="flex" style={{ minWidth: 'max-content' }}>
          {/* Pitch labels */}
          <div className="flex-shrink-0" style={{ width: MELODY_PITCH_W }}>
            <div style={{ height: 16 }} />
            {Array.from({ length: TOTAL_NOTES }, (_, i) => {
              const midi = MIDI_MAX - i
              const isBlack = BLACK.includes(midi % 12)
              const label = pitchLabel(midi)
              const labelColor = isBlack ? '#3A332C' : label ? '#A39B8C' : '#6B6357'
              return (
                <div key={midi} className="flex items-center justify-end pr-1 select-none text-[8px]"
                  style={{ height: CELL_H, color: labelColor }}>
                  {label}
                </div>
              )
            })}
          </div>

          {/* Grid */}
          <div>
            {/* Beat header */}
            <div className="flex" style={{ height: 16 }}>
              {Array.from({ length: totalBeats }, (_, beat) => (
                <div key={beat} className="flex-shrink-0 flex items-center justify-center select-none text-[8px]"
                  style={{
                    width: MELODY_CELL_W, minWidth: MELODY_CELL_W,
                    borderRight: '1px solid #3A332C',
                    color: beat % beatsPerBar === 0 ? '#6B6357' : '#3A332C',
                  }}>
                  {beat % beatsPerBar === 0 ? `${Math.floor(beat / beatsPerBar) + 1}` : '·'}
                </div>
              ))}
            </div>

            {/* Note rows */}
            {Array.from({ length: TOTAL_NOTES }, (_, i) => {
              const midi = MIDI_MAX - i
              const semi = midi % 12
              const inScale = scaleSemis.has(semi)
              const isTonic = semi === tonicSemi
              const isBlack = BLACK.includes(semi)
              const rowNotes = section.melody.filter(n => n.pitch === midi)

              return (
                <div key={midi} className="flex" style={{ height: CELL_H }}>
                  {Array.from({ length: totalBeats }, (_, beat) => {
                    const hasNote = rowNotes.some(n => n.startBeat === beat)
                    const chord = getChordsAtBeat(beat)
                    const isChordTone = chord ? chordToneCache.get(chord.id)?.has(semi) : false
                    const isBarLine = beat % beatsPerBar === 0

                    const bg = hasNote
                      ? (isTonic ? '#b45309' : '#d97706')
                      : isTonic && inScale ? '#2a1e0a'
                      : inScale ? (isChordTone ? '#1c2a10' : '#1a1208')
                      : isBlack ? '#0e0a06' : '#16100a'

                    return (
                      <div key={beat} className="flex-shrink-0 cursor-pointer hover:brightness-125 transition-[filter]"
                        style={{
                          width: MELODY_CELL_W, minWidth: MELODY_CELL_W, height: CELL_H, background: bg,
                          borderRight: `1px solid ${isBarLine ? '#3A332C' : '#221E1A'}`,
                          borderBottom: i < TOTAL_NOTES - 1 ? '1px solid #221E1A' : undefined,
                        }}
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
  )
}
