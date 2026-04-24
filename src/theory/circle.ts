import type { KeySignature, NoteName } from '../types'
import { noteToSemitone } from './notes'
import { scaleNotes } from './scales'

export const CIRCLE_MAJOR: NoteName[] = ['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F']
export const CIRCLE_MINOR: NoteName[] = ['A','E','B','F#','C#','G#','D#','Bb','F','C','G','D']

export const RELATIVE_MINOR: Record<string, NoteName> = {
  C:'A', G:'E', D:'B', A:'F#', E:'C#', B:'G#', 'F#':'D#',
  Db:'Bb', Ab:'F', Eb:'C', Bb:'G', F:'D',
}
export const RELATIVE_MAJOR: Record<string, NoteName> = {
  A:'C', E:'G', B:'D', 'F#':'A', 'C#':'E', 'G#':'B', 'D#':'F#',
  Bb:'Db', F:'Ab', C:'Eb', G:'Bb', D:'F',
}

export function circleIndex(tonic: NoteName): number {
  const i = CIRCLE_MAJOR.indexOf(tonic)
  if (i !== -1) return i
  const semi = noteToSemitone(tonic)
  return CIRCLE_MAJOR.findIndex(n => noteToSemitone(n) === semi)
}

export function pivotChords(keyA: KeySignature, keyB: KeySignature): NoteName[] {
  const semisB = new Set(scaleNotes(keyB.tonic, keyB.mode).map(n => noteToSemitone(n)))
  return scaleNotes(keyA.tonic, keyA.mode).filter(n => semisB.has(noteToSemitone(n)))
}

export function sharpFlatCount(tonic: NoteName): number {
  // Positive = sharps, negative = flats
  const ORDER = ['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F']
  const i = ORDER.findIndex(n => noteToSemitone(n as NoteName) === noteToSemitone(tonic))
  if (i <= 6) return i   // 0–6 sharps
  return i - 12          // -1 to -5 flats
}
