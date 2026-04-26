import type { Chord, KeySignature } from '../types'
import type { Mode } from '../types'
import { noteToSemitone, semitoneToNote, useFlatsForKey } from './notes'
import { scaleNotes, SCALE_INTERVALS } from './scales'
import { diatonicChords, functionTag, romanNumeral, CHORD_DISPLAY } from './chords'

export interface ChordSuggestion {
  chord: Chord
  group: 'strong-diatonic' | 'diatonic' | 'borrowed' | 'secondary-dominant' | 'chromatic'
  rationale: string
}

// Labels are intentionally generic so they hold in any mode (P2)
const STRONG_MOVES: [number, number, string][] = [
  [4, 0, 'Dominant resolution (V→I)'],
  [6, 0, 'Leading-tone resolution (VII→I)'],
  [3, 0, 'Plagal cadence (IV→I)'],
  [1, 4, 'ii→V setup'],
  [4, 5, 'Deceptive cadence (V→vi)'],
  [0, 3, 'I→IV subdominant motion'],
  [0, 4, 'I→V dominant motion'],
  [5, 1, 'vi→ii'],
  [5, 3, 'vi→IV'],
  [2, 5, 'iii→vi'],
]

// Most idiomatic parallel-mode source per mode (P1)
const PARALLEL_BORROW_SOURCE: Partial<Record<Mode, Mode>> = {
  ionian:     'aeolian',
  aeolian:    'ionian',
  dorian:     'aeolian',     // characteristic ♭6 borrow
  mixolydian: 'ionian',      // raises the 7th
  lydian:     'ionian',      // lowers the 4th
  phrygian:   'aeolian',     // raises the ♭2
  locrian:    'aeolian',     // raises the ♭5
}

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
    const dedupKey = `${chord.root}${chord.quality}` // renamed from key to avoid shadowing (P3)
    if (seen.has(dedupKey)) return
    seen.add(dedupKey)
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

  // Secondary dominants: V7 whose root is a P5 above each scale degree (P1: was +5, now +7)
  scale.forEach((note, i) => {
    const domRoot = semitoneToNote((noteToSemitone(note) + 7) % 12, preferFlat)
    const dom: Chord = { id: '', root: domRoot, quality: '7', bass: null, durationBeats: 4 }
    if (functionTag(dom, key) === 'secondary-dominant') {
      const targetChord = diatonic[i]
      const targetRoman = romanNumeral(targetChord, key)
      const targetLabel = `${targetChord.root}${CHORD_DISPLAY[targetChord.quality]}`
      add(dom, 'secondary-dominant', `V7/${targetRoman} → ${targetLabel}`)
    }
  })

  // Borrowed from parallel mode (P1: mode-aware lookup instead of hardcoded ionian↔aeolian)
  const parallelMode = PARALLEL_BORROW_SOURCE[key.mode]
  if (parallelMode) {
    const parallelLabel = parallelMode === 'ionian' ? 'parallel major' : 'parallel minor'
    const tonicSemi = noteToSemitone(key.tonic)
    diatonicChords(key.tonic, parallelMode).forEach(ch => {
      if (functionTag(ch, key) !== 'borrowed') return
      if (noteToSemitone(ch.root) === tonicSemi) return  // P2: skip parallel tonic (effectively a key change)
      const chLabel = `${ch.root}${CHORD_DISPLAY[ch.quality]}`
      const chSemi = noteToSemitone(ch.root)
      const counterpart = diatonic.find(d => noteToSemitone(d.root) === chSemi)
      const replaces = counterpart ? ` — replaces ${counterpart.root}${CHORD_DISPLAY[counterpart.quality]}` : ''
      add(ch, 'borrowed', `${chLabel} from ${parallelLabel}${replaces}`)
    })
  }

  // Chromatic mediants — mirror quality of last chord (P1: was always 'maj')
  const mediantQuality = (last.quality === 'min' || last.quality === 'm7') ? 'min' : 'maj'
  for (const offset of [3, -3, 4, -4]) {
    const root = semitoneToNote((lastSemi + offset + 12) % 12, preferFlat)
    add({ id: '', root, quality: mediantQuality, bass: null, durationBeats: 4 }, 'chromatic', 'Chromatic mediant')
  }

  // Tritone sub — only when last chord is ii, IV, or V approaching tonic (P2: was context-free)
  const tritoneGate = new Set([1, 3, 4])
  if (lastDeg !== -1 && tritoneGate.has(lastDeg)) {
    const vRoot = semitoneToNote((noteToSemitone(scale[0]) + 7) % 12, preferFlat)
    const subRoot = semitoneToNote((noteToSemitone(vRoot) + 6) % 12, true)
    add({ id: '', root: subRoot, quality: '7', bass: null, durationBeats: 4 }, 'chromatic', 'Tritone sub — chromatic approach to I (replaces V7)')
  }

  return suggestions
}
