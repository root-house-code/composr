import type { Chord, KeySignature } from '../types'
import { noteToSemitone, semitoneToNote, useFlatsForKey } from './notes'
import { scaleNotes, SCALE_INTERVALS } from './scales'
import { diatonicChords, functionTag } from './chords'

export interface ChordSuggestion {
  chord: Chord
  group: 'strong-diatonic' | 'diatonic' | 'borrowed' | 'secondary-dominant' | 'chromatic'
  rationale: string
}

const STRONG_MOVES: [number, number, string][] = [
  [4, 0, 'Authentic cadence (V→I)'],
  [6, 0, 'Leading-tone resolution (vii°→I)'],
  [3, 0, 'Plagal cadence (IV→I)'],
  [1, 4, 'ii→V setup'],
  [4, 5, 'Deceptive cadence (V→vi)'],
  [0, 3, 'I→IV subdominant motion'],
  [0, 4, 'I→V dominant motion'],
  [5, 1, 'vi→ii'],
  [5, 3, 'vi→IV'],
  [2, 5, 'iii→vi'],
]

export function nextChordSuggestions(progression: Chord[], key: KeySignature): ChordSuggestion[] {
  if (!progression.length) return []
  const intervals = SCALE_INTERVALS[key.mode]
  if (intervals.length < 7) return []

  const last = progression[progression.length - 1]
  const scale = scaleNotes(key.tonic, key.mode)
  const diatonic = diatonicChords(key.tonic, key.mode)
  const preferFlat = useFlatsForKey(key.tonic)
  const lastSemi = noteToSemitone(last.root)
  const lastDeg = scale.findIndex(n => noteToSemitone(n) === lastSemi)

  const suggestions: ChordSuggestion[] = []
  const seen = new Set<string>()

  function add(chord: Chord, group: ChordSuggestion['group'], rationale: string) {
    const key = `${chord.root}${chord.quality}`
    if (seen.has(key)) return
    seen.add(key)
    suggestions.push({ chord: { ...chord, id: `sug-${suggestions.length}` }, group, rationale })
  }

  // Strong diatonic moves from current degree
  if (lastDeg !== -1) {
    for (const [from, to, rationale] of STRONG_MOVES) {
      if (from === lastDeg && to < diatonic.length) {
        add(diatonic[to], 'strong-diatonic', rationale)
      }
    }
  }

  // All remaining diatonic chords
  diatonic.forEach((ch, i) => {
    if (i !== lastDeg) add(ch, 'diatonic', `Diatonic degree ${i + 1}`)
  })

  // Secondary dominants: V of each scale degree
  scale.forEach((note, i) => {
    const domRoot = semitoneToNote((noteToSemitone(note) + 5) % 12, preferFlat)
    const dom: Chord = { id: '', root: domRoot, quality: '7', bass: null, durationBeats: 4 }
    const tag = functionTag(dom, key)
    if (tag === 'secondary-dominant') {
      add(dom, 'secondary-dominant', `Secondary dominant of ${note} (degree ${i + 1})`)
    }
  })

  // Borrowed from parallel
  const parallelMode = key.mode === 'ionian' ? 'aeolian' : 'ionian'
  diatonicChords(key.tonic, parallelMode).forEach(ch => {
    if (functionTag(ch, key) === 'borrowed') {
      add(ch, 'borrowed', `Borrowed from parallel ${parallelMode === 'ionian' ? 'major' : 'minor'}`)
    }
  })

  // Chromatic mediants (major 3rd / minor 3rd relations)
  for (const offset of [3, -3, 4, -4]) {
    const root = semitoneToNote((lastSemi + offset + 12) % 12, preferFlat)
    add({ id: '', root, quality: 'maj', bass: null, durationBeats: 4 }, 'chromatic', 'Chromatic mediant')
  }

  // Tritone sub of dominant
  if (lastDeg !== -1) {
    const vRoot = semitoneToNote((noteToSemitone(scale[0]) + 7) % 12, preferFlat)
    const tritoneSub = semitoneToNote((noteToSemitone(vRoot) + 6) % 12, true)
    add({ id: '', root: tritoneSub, quality: '7', bass: null, durationBeats: 4 }, 'chromatic', 'Tritone substitution')
  }

  return suggestions
}
