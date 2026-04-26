import { create } from 'zustand'

interface HighlightState {
  semis: number[] | null   // active semitones 0-11
  root: number | null       // root semitone for circle-of-fifths
  setHighlight: (semis: number[], root: number | null) => void
  clearHighlight: () => void
}

export const useHighlight = create<HighlightState>()((set) => ({
  semis: null,
  root: null,
  setHighlight: (semis, root) => set({ semis, root }),
  clearHighlight: () => set({ semis: null, root: null }),
}))

export function hasOverlap(highlightSemis: number[] | null, chordSemis: number[]): boolean {
  if (!highlightSemis) return false
  return chordSemis.some(s => highlightSemis.includes(s % 12))
}
