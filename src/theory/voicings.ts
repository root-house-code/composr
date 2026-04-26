import type { Chord, ChordQuality, NoteName } from '../types'
import { noteToSemitone } from './notes'
import { CHORD_INTERVALS } from './chords'

// Guitar string open semitones: low E=4, A=9, D=2, G=7, B=11, high E=4
const OPEN_SEMIS = [4, 9, 2, 7, 11, 4]

// Fret offsets relative to barre position for each shape.
// -1 = muted, 0 = open/barre, positive = barre + offset
const BARRE_SHAPES: Record<string, readonly number[]> = {
  'E-maj':  [0, 2, 2, 1, 0, 0],
  'E-min':  [0, 2, 2, 0, 0, 0],
  'E-7':    [0, 2, 0, 1, 0, 0],
  'E-m7':   [0, 2, 0, 0, 0, 0],
  'E-maj7': [0, 2, 1, 1, 0, 0],
  'A-maj':  [-1, 0, 2, 2, 2, 0],
  'A-min':  [-1, 0, 2, 2, 1, 0],
  'A-7':    [-1, 0, 2, 0, 2, 0],
  'A-m7':   [-1, 0, 2, 0, 1, 0],
  'A-maj7': [-1, 0, 2, 1, 2, 0],
}

// Which string (0=low E, 1=A) carries the root note for each shape
const ROOT_STRING: Record<string, number> = {
  'E-maj': 0, 'E-min': 0, 'E-7': 0, 'E-m7': 0, 'E-maj7': 0,
  'A-maj': 1, 'A-min': 1, 'A-7': 1, 'A-m7': 1, 'A-maj7': 1,
}

// Map chord quality to the best matching barre shapes
const QUALITY_SHAPES: Partial<Record<ChordQuality, string[]>> = {
  'maj':   ['E-maj', 'A-maj'],
  'min':   ['E-min', 'A-min'],
  '7':     ['E-7',   'A-7'],
  'm7':    ['E-m7',  'A-m7'],
  'maj7':  ['E-maj7','A-maj7'],
  'dim':   ['E-min', 'A-min'],
  'dim7':  ['E-min', 'A-min'],
  'aug':   ['E-maj', 'A-maj'],
  'sus2':  ['E-maj', 'A-maj'],
  'sus4':  ['E-maj', 'A-maj'],
  'm7b5':  ['E-m7',  'A-m7'],
  '6':     ['E-maj', 'A-maj'],
  'm6':    ['E-min', 'A-min'],
  '9':     ['E-7',   'A-7'],
  'add9':  ['E-maj', 'A-maj'],
}

export type GuitarFrets = readonly [number, number, number, number, number, number]

export function guitarVoicings(root: NoteName, quality: ChordQuality): GuitarFrets[] {
  const rootSemi = noteToSemitone(root)
  const shapes = QUALITY_SHAPES[quality] ?? ['E-maj', 'A-maj']
  const voicings: GuitarFrets[] = []

  for (const shapeName of shapes) {
    const shape = BARRE_SHAPES[shapeName]
    const rootStr = ROOT_STRING[shapeName]
    const openSemi = OPEN_SEMIS[rootStr]

    // Base fret for this shape (0 = open position)
    const baseFret = ((rootSemi - openSemi) + 12) % 12

    // Add the voicing at baseFret, and also at baseFret+12 if it fits on the neck
    for (const shift of [0, 12]) {
      const fret = baseFret + shift
      if (fret > 15) continue
      const v = shape.map(s => s === -1 ? -1 : s + fret) as unknown as GuitarFrets
      voicings.push(v)
    }
  }

  // Sort ascending by lowest non-muted fret (open-position chords first)
  voicings.sort((a, b) => {
    const minA = Math.min(...[...a].filter(f => f >= 0))
    const minB = Math.min(...[...b].filter(f => f >= 0))
    return minA - minB
  })

  // Deduplicate identical voicings
  const seen = new Set<string>()
  return voicings.filter(v => {
    const k = [...v].join(',')
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

// Returns piano voicings as sets of semitone offsets from C (0–23, two octaves).
// Generates root position + all inversions, each within the lowest viable range.
export function pianoVoicings(chord: Chord): number[][] {
  const root = noteToSemitone(chord.root)
  const intervals = CHORD_INTERVALS[chord.quality]
  // Absolute semitones 0–11
  const tones = intervals.map(i => (root + i) % 12).sort((a, b) => a - b)
  const n = tones.length

  return Array.from({ length: n }, (_, inv) =>
    tones.map((s, i) => (i < inv ? s + 12 : s)).sort((a, b) => a - b)
  )
}
