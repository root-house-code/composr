import { create } from 'zustand'

export type HighlightSource = 'note' | 'chord' | null

interface HighlightState {
  source: HighlightSource
  // note hover: which pitch class (0-11)
  noteSemi: number | null
  // chord hover: root, quality, tones, and the function-tag color to use for related rings
  chordRoot: number | null
  chordQuality: string | null
  chordSemis: number[] | null
  chordColor: string

  setNoteHighlight: (semi: number) => void
  setChordHighlight: (root: number, quality: string, semis: number[], color: string) => void
  clearHighlight: () => void
}

export const useHighlight = create<HighlightState>()((set) => ({
  source: null,
  noteSemi: null,
  chordRoot: null,
  chordQuality: null,
  chordSemis: null,
  chordColor: '#6B47C9',

  setNoteHighlight: (semi) => set({
    source: 'note', noteSemi: semi,
    chordRoot: null, chordQuality: null, chordSemis: null,
  }),
  setChordHighlight: (root, quality, semis, color) => set({
    source: 'chord', chordRoot: root, chordQuality: quality, chordSemis: semis, chordColor: color,
    noteSemi: null,
  }),
  clearHighlight: () => set({
    source: null, noteSemi: null,
    chordRoot: null, chordQuality: null, chordSemis: null,
  }),
}))

/**
 * Is a pitch class (0-11) related to the current highlight?
 * - note hover  → true if semi matches the hovered note
 * - chord hover → true if semi is a tone of the hovered chord
 */
export function noteIsRelated(
  source: HighlightSource,
  noteSemi: number | null,
  chordSemis: number[] | null,
  semi: number,
): boolean {
  if (source === 'note')  return noteSemi === semi
  if (source === 'chord') return chordSemis?.includes(semi) ?? false
  return false
}

/**
 * Does a chord (root semitone + quality string) match the current chord highlight?
 * Only true when source = 'chord' and root+quality are identical.
 */
export function chordIsRelated(
  source: HighlightSource,
  chordRoot: number | null,
  chordQuality: string | null,
  root: number,
  quality: string,
): boolean {
  return source === 'chord' && chordRoot === root && chordQuality === quality
}

/** Known accent colors → rgba at given opacity */
export function accentAt(hex: string, opacity: number): string {
  const rgb: Record<string, string> = {
    '#6B47C9': '107,71,201',
    '#C99948': '201,153,72',
    '#4A9B96': '74,155,150',
    '#8B7BAA': '139,123,170',
  }
  return `rgba(${rgb[hex] ?? '107,71,201'},${opacity})`
}
