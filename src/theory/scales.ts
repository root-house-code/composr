import type { Mode, NoteName } from '../types'
import { noteToSemitone, semitoneToNote, useFlatsForKey } from './notes'

export const SCALE_INTERVALS: Record<Mode, number[]> = {
  'ionian':             [0,2,4,5,7,9,11],
  'dorian':             [0,2,3,5,7,9,10],
  'phrygian':           [0,1,3,5,7,8,10],
  'lydian':             [0,2,4,6,7,9,11],
  'mixolydian':         [0,2,4,5,7,9,10],
  'aeolian':            [0,2,3,5,7,8,10],
  'locrian':            [0,1,3,5,6,8,10],
  'harmonic-minor':     [0,2,3,5,7,8,11],
  'melodic-minor':      [0,2,3,5,7,9,11],
  'dorian-b2':          [0,1,3,5,7,9,10],
  'lydian-dominant':    [0,2,4,6,7,9,10],
  'phrygian-dominant':  [0,1,4,5,7,8,10],
  'mixolydian-b6':      [0,2,4,5,7,8,10],
  'major-pentatonic':   [0,2,4,7,9],
  'minor-pentatonic':   [0,3,5,7,10],
  'blues':              [0,3,5,6,7,10],
}

export const MODE_NAMES: Record<Mode, string> = {
  'ionian':            'Ionian (Major)',
  'dorian':            'Dorian',
  'phrygian':          'Phrygian',
  'lydian':            'Lydian',
  'mixolydian':        'Mixolydian',
  'aeolian':           'Aeolian (Minor)',
  'locrian':           'Locrian',
  'harmonic-minor':    'Harmonic Minor',
  'melodic-minor':     'Melodic Minor',
  'dorian-b2':         'Dorian ♭2',
  'lydian-dominant':   'Lydian Dominant',
  'phrygian-dominant': 'Phrygian Dominant',
  'mixolydian-b6':     'Mixolydian ♭6',
  'major-pentatonic':  'Major Pentatonic',
  'minor-pentatonic':  'Minor Pentatonic',
  'blues':             'Blues',
}

export const MODE_DESCRIPTIONS: Record<Mode, string> = {
  'ionian':            'The major scale — bright, resolved, foundational.',
  'dorian':            'Minor with a bright 6th. Think "So What," "Oye Como Va."',
  'phrygian':          'Minor with a dark ♭2. Spanish/flamenco flavour.',
  'lydian':            'Major with a raised 4th. Dreamy, floating.',
  'mixolydian':        'Major with a ♭7. Rock, blues-rock, folk.',
  'aeolian':           'Natural minor — melancholy, introspective.',
  'locrian':           'Diminished tonic — unstable, tense. Rare.',
  'harmonic-minor':    'Minor with a raised 7th. Classical, dramatic.',
  'melodic-minor':     'Minor with raised 6th and 7th. Jazz, sophisticated.',
  'dorian-b2':         'Exotic, Eastern sound.',
  'lydian-dominant':   'Lydian with a ♭7. Tritone-sub sound.',
  'phrygian-dominant': 'Major chord on ♭2 root. Spanish, dramatic.',
  'mixolydian-b6':     'Major with ♭7 and ♭6. Film music, tension.',
  'major-pentatonic':  'Five-note major subset. Country, folk, pop.',
  'minor-pentatonic':  'Five-note minor subset. Blues, rock, universal.',
  'blues':             'Minor pentatonic + blue note (♭5).',
}

export const DIATONIC_MODES: Mode[] = ['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian']

export function scaleNotes(tonic: NoteName, mode: Mode): NoteName[] {
  const root = noteToSemitone(tonic)
  const preferFlat = useFlatsForKey(tonic)
  return SCALE_INTERVALS[mode].map(i => semitoneToNote(root + i, preferFlat))
}

export function isNoteInScale(note: NoteName, tonic: NoteName, mode: Mode): boolean {
  const noteSemi = noteToSemitone(note)
  return scaleNotes(tonic, mode).some(n => noteToSemitone(n) === noteSemi)
}
