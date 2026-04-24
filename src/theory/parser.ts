import { v4 as uuidv4 } from 'uuid'
import type { Chord, ChordQuality, NoteName } from '../types'

const NOTE_RE = /^([A-G][#b]?)/

const QUALITY_MAP: [RegExp, ChordQuality][] = [
  [/^maj7/i,         'maj7'],
  [/^m7b5/i,         'm7b5'],
  [/^ø7?/,           'm7b5'],
  [/^m7/i,           'm7'],
  [/^(dim7|°7|o7)/i, 'dim7'],
  [/^(dim|°|o)(?!7)/i,'dim'],
  [/^aug|\+(?!\d)/i, 'aug'],
  [/^sus2/i,         'sus2'],
  [/^sus4?/i,        'sus4'],
  [/^maj(?!7)/i,     'maj'],
  [/^[Mm](?!aj|7)/,  'min'],
  [/^add9/i,         'add9'],
  [/^9/,             '9'],
  [/^7/,             '7'],
  [/^6/,             '6'],
]

export function parseChord(input: string): Chord | null {
  const s = input.trim()
  const noteMatch = s.match(NOTE_RE)
  if (!noteMatch) return null

  const root = noteMatch[1] as NoteName
  let rest = s.slice(root.length)

  let bass: NoteName | null = null
  const slashIdx = rest.indexOf('/')
  if (slashIdx !== -1) {
    const bassMatch = rest.slice(slashIdx + 1).match(NOTE_RE)
    if (bassMatch) {
      bass = bassMatch[1] as NoteName
      rest = rest.slice(0, slashIdx)
    }
  }

  let quality: ChordQuality = 'maj'
  for (const [re, q] of QUALITY_MAP) {
    if (re.test(rest)) { quality = q; break }
  }

  return { id: uuidv4(), root, quality, bass, durationBeats: 4 }
}
