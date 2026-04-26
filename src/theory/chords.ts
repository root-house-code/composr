import type { Chord, ChordQuality, FunctionTag, KeySignature, Mode, NoteName } from '../types'
import { noteToSemitone, semitoneToNote, useFlatsForKey } from './notes'
import { scaleNotes, SCALE_INTERVALS } from './scales'

export const CHORD_INTERVALS: Record<ChordQuality, number[]> = {
  'maj':   [0,4,7],
  'min':   [0,3,7],
  'dim':   [0,3,6],
  'aug':   [0,4,8],
  'sus2':  [0,2,7],
  'sus4':  [0,5,7],
  '7':     [0,4,7,10],
  'maj7':  [0,4,7,11],
  'm7':    [0,3,7,10],
  'm7b5':  [0,3,6,10],
  'dim7':  [0,3,6,9],
  '6':     [0,4,7,9],
  'm6':    [0,3,7,9],
  '9':     [0,4,7,10,14],
  'add9':  [0,4,7,14],
}

export const CHORD_DISPLAY: Record<ChordQuality, string> = {
  'maj':   '',
  'min':   'm',
  'dim':   '°',
  'aug':   '+',
  'sus2':  'sus2',
  'sus4':  'sus4',
  '7':     '7',
  'maj7':  'maj7',
  'm7':    'm7',
  'm7b5':  'm7♭5',
  'dim7':  '°7',
  '6':     '6',
  'm6':    'm6',
  '9':     '9',
  'add9':  'add9',
}

export function chordSymbol(chord: Chord): string {
  return `${chord.root}${CHORD_DISPLAY[chord.quality]}${chord.bass ? '/' + chord.bass : ''}`
}

export function chordTones(chord: Chord): number[] {
  const root = noteToSemitone(chord.root)
  return CHORD_INTERVALS[chord.quality].map(i => (root + i) % 12)
}

function isMinorQuality(q: ChordQuality): boolean {
  return ['min','m7','m7b5','dim','dim7'].includes(q)
}

const ROMAN_UP = ['I','II','III','IV','V','VI','VII']
const ROMAN_LO = ['i','ii','iii','iv','v','vi','vii']
const CHROMATIC_UP = ['I','♭II','II','♭III','III','IV','♭V','V','♭VI','VI','♭VII','VII']
const CHROMATIC_LO = ['i','♭ii','ii','♭iii','iii','iv','♭v','v','♭vi','vi','♭vii','vii']

export function romanNumeral(chord: Chord, key: KeySignature): string {
  const scale = scaleNotes(key.tonic, key.mode)
  const rootSemi = noteToSemitone(chord.root)
  const tonicSemi = noteToSemitone(key.tonic)
  const degree = scale.findIndex(n => noteToSemitone(n) === rootSemi)

  const isMin = isMinorQuality(chord.quality)
  let base: string

  if (degree === -1) {
    const interval = ((rootSemi - tonicSemi) + 12) % 12
    base = isMin ? CHROMATIC_LO[interval] : CHROMATIC_UP[interval]
  } else {
    base = isMin ? ROMAN_LO[degree] : ROMAN_UP[degree]
  }

  if (chord.quality === 'dim' || chord.quality === 'dim7') base += '°'
  else if (chord.quality === 'm7b5') base += 'ø'
  else if (chord.quality === 'aug') base += '+'
  else if (chord.quality === 'maj7') base += 'Δ'
  else if (chord.quality === '7' || chord.quality === 'm7') base += '7'

  return base
}

export function functionTag(chord: Chord, key: KeySignature): FunctionTag {
  const scale = scaleNotes(key.tonic, key.mode)
  const scaleSemis = new Set(scale.map(n => noteToSemitone(n)))
  const tones = chordTones(chord)

  if (tones.every(t => scaleSemis.has(t))) return 'diatonic'

  // Secondary dominant: major/dom7 chord whose root is a P5 below a scale tone
  if (chord.quality === 'maj' || chord.quality === '7') {
    const target = (noteToSemitone(chord.root) + 7) % 12
    if (scaleSemis.has(target)) return 'secondary-dominant'
  }

  // Borrowed: all tones in parallel major/minor
  const parallelMode: Mode = key.mode === 'ionian' ? 'aeolian' : 'ionian'
  const parallelSemis = new Set(scaleNotes(key.tonic, parallelMode).map(n => noteToSemitone(n)))
  if (tones.every(t => parallelSemis.has(t))) return 'borrowed'

  return 'chromatic'
}

// Diatonic triad quality for each mode degree
const MODE_TRIADS: Record<string, ChordQuality[]> = {
  'ionian':     ['maj','min','min','maj','maj','min','dim'],
  'dorian':     ['min','min','maj','maj','min','dim','maj'],
  'phrygian':   ['min','maj','maj','min','dim','maj','min'],
  'lydian':     ['maj','maj','min','dim','maj','min','min'],
  'mixolydian': ['maj','min','dim','maj','min','min','maj'],
  'aeolian':    ['min','dim','maj','min','min','maj','maj'],
  'locrian':    ['dim','maj','min','min','maj','maj','min'],
  'harmonic-minor': ['min','dim','aug','min','maj','maj','dim'],
  'melodic-minor':  ['min','min','aug','maj','maj','dim','dim'],
}

export function diatonicChords(tonic: NoteName, mode: Mode): Chord[] {
  const intervals = SCALE_INTERVALS[mode]
  if (intervals.length < 7) return []
  const qualities = MODE_TRIADS[mode] || MODE_TRIADS['ionian']
  const rootSemi = noteToSemitone(tonic)
  const preferFlat = useFlatsForKey(tonic)
  return intervals.slice(0, 7).map((interval, i) => ({
    id: `dia-${i}`,
    root: semitoneToNote(rootSemi + interval, preferFlat),
    quality: qualities[i],
    bass: null,
    durationBeats: 4,
  }))
}

export function borrowedChords(tonic: NoteName, mode: Mode): Chord[] {
  const rootSemi = noteToSemitone(tonic)
  const preferFlat = useFlatsForKey(tonic)
  const flat = (s: number) => semitoneToNote(rootSemi + s, true)
  const nat  = (s: number) => semitoneToNote(rootSemi + s, preferFlat)

  if (mode === 'ionian') {
    return [
      { id: 'b-bVII', root: flat(10), quality: 'maj', bass: null, durationBeats: 4 },
      { id: 'b-bVI',  root: flat(8),  quality: 'maj', bass: null, durationBeats: 4 },
      { id: 'b-iv',   root: flat(5),  quality: 'min', bass: null, durationBeats: 4 },
      { id: 'b-bIII', root: flat(3),  quality: 'maj', bass: null, durationBeats: 4 },
    ]
  }
  if (mode === 'aeolian' || mode === 'dorian') {
    return [
      { id: 'b-IV', root: nat(5), quality: 'maj', bass: null, durationBeats: 4 },
      { id: 'b-V',  root: nat(7), quality: 'maj', bass: null, durationBeats: 4 },
    ]
  }
  return []
}
