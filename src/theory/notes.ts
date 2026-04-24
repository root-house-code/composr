import type { NoteName } from '../types'

export const CHROMATIC_SHARP: NoteName[] = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
export const CHROMATIC_FLAT: NoteName[]  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']

const FLAT_KEYS = new Set<NoteName>(['F','Bb','Eb','Ab','Db','Gb'])

export function noteToSemitone(note: NoteName): number {
  const i = CHROMATIC_SHARP.indexOf(note)
  return i !== -1 ? i : CHROMATIC_FLAT.indexOf(note)
}

export function semitoneToNote(semitone: number, preferFlat = false): NoteName {
  const s = ((semitone % 12) + 12) % 12
  return preferFlat ? CHROMATIC_FLAT[s] : CHROMATIC_SHARP[s]
}

export function useFlatsForKey(tonic: NoteName): boolean {
  return FLAT_KEYS.has(tonic)
}

export function noteToMidi(note: NoteName, octave: number): number {
  return noteToSemitone(note) + (octave + 1) * 12
}

export function midiToNote(midi: number): { note: NoteName; octave: number } {
  const s = midi % 12
  return { note: CHROMATIC_SHARP[s], octave: Math.floor(midi / 12) - 1 }
}

export function intervalBetween(a: NoteName, b: NoteName): number {
  return ((noteToSemitone(b) - noteToSemitone(a)) + 12) % 12
}

export function enharmonicEquiv(a: NoteName, b: NoteName): boolean {
  return noteToSemitone(a) === noteToSemitone(b)
}
