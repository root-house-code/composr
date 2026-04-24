export type NoteName =
  | 'C' | 'C#' | 'Db' | 'D' | 'D#' | 'Eb' | 'E'
  | 'F' | 'F#' | 'Gb' | 'G' | 'G#' | 'Ab' | 'A' | 'A#' | 'Bb' | 'B'

export type ChordQuality =
  | 'maj' | 'min' | 'dim' | 'aug' | 'sus2' | 'sus4'
  | '7' | 'maj7' | 'm7' | 'm7b5' | 'dim7' | '6' | 'm6' | '9' | 'add9'

export type Mode =
  | 'ionian' | 'dorian' | 'phrygian' | 'lydian' | 'mixolydian' | 'aeolian' | 'locrian'
  | 'harmonic-minor' | 'melodic-minor'
  | 'major-pentatonic' | 'minor-pentatonic' | 'blues'
  | 'dorian-b2' | 'lydian-dominant' | 'phrygian-dominant' | 'mixolydian-b6'

export type FunctionTag = 'diatonic' | 'secondary-dominant' | 'borrowed' | 'chromatic'

export interface KeySignature {
  tonic: NoteName
  mode: Mode
}

export interface Chord {
  id: string
  root: NoteName
  quality: ChordQuality
  bass: NoteName | null
  durationBeats: number
}

export interface MelodyNote {
  id: string
  pitch: number
  startBeat: number
  durationBeats: number
}

export interface Section {
  id: string
  name: string
  key: KeySignature | null
  progression: Chord[]
  melody: MelodyNote[]
  lengthInBars: number
}

export interface Song {
  id: string
  name: string
  tempo: number
  timeSignature: { num: number; den: number }
  key: KeySignature
  sections: Section[]
  arrangement: string[]
  createdAt: string
  updatedAt: string
}

export interface StarterSection {
  name: string
  key: KeySignature | null
  progression: Omit<Chord, 'id'>[]
  melody: Omit<MelodyNote, 'id'>[]
  lengthInBars: number
}

export interface Starter {
  id: string
  name: string
  description: string
  moodTags: MoodTag[]
  theoryTags: string[]
  key: KeySignature
  tempo: number
  timeSignature: { num: number; den: number }
  sections: StarterSection[]
}

export type MoodTag =
  | 'melancholy' | 'driving' | 'dreamy' | 'anxious' | 'triumphant'
  | 'playful' | 'meditative' | 'menacing' | 'nostalgic' | 'bittersweet'
