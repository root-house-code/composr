import type { Starter } from '../types'

export const MOOD_TAGS = [
  'melancholy','driving','dreamy','anxious','triumphant',
  'playful','meditative','menacing','nostalgic','bittersweet',
] as const

export const STARTERS: Starter[] = [
  {
    id: 's01', name: 'Rainy Window', description: 'Classic Dorian groove — minor with that lifted 6th.',
    moodTags: ['melancholy','meditative'], theoryTags: ['dorian','minor'],
    key: { tonic: 'A', mode: 'dorian' }, tempo: 76, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'A', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'A', quality: 'min', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's02', name: 'Morning Light', description: 'Simple diatonic pop in C major.',
    moodTags: ['dreamy','playful'], theoryTags: ['ionian','major'],
    key: { tonic: 'C', mode: 'ionian' }, tempo: 92, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'A', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's03', name: 'Midnight Drive', description: 'E natural minor — brooding and cinematic.',
    moodTags: ['melancholy','driving'], theoryTags: ['aeolian','minor'],
    key: { tonic: 'E', mode: 'aeolian' }, tempo: 105, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'B', quality: 'min', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's04', name: 'Victory Lap', description: 'Triumphant G major with a strong V-I finish.',
    moodTags: ['triumphant','driving'], theoryTags: ['ionian','major'],
    key: { tonic: 'G', mode: 'ionian' }, tempo: 120, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Chorus', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's05', name: 'Celtic Road', description: 'D Mixolydian — folk rock with a ♭VII twist.',
    moodTags: ['playful','nostalgic'], theoryTags: ['mixolydian'],
    key: { tonic: 'D', mode: 'mixolydian' }, tempo: 110, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's06', name: 'Borrowed Hearts', description: 'F major with borrowed ♭VII and iv for colour.',
    moodTags: ['bittersweet','nostalgic'], theoryTags: ['ionian','borrowed-chord'],
    key: { tonic: 'F', mode: 'ionian' }, tempo: 84, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'Bb', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'Eb', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's07', name: 'Jazz Corridor', description: 'ii–V–I in Dm. The backbone of jazz.',
    moodTags: ['meditative','nostalgic'], theoryTags: ['minor','includes-secondary-dominant'],
    key: { tonic: 'D', mode: 'aeolian' }, tempo: 88, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'A Section', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'E', quality: 'm7b5', bass: null, durationBeats: 4 },
          { root: 'A', quality: '7', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'min', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's08', name: 'Power Surge', description: 'E minor power ballad — big chords, big feels.',
    moodTags: ['driving','anxious'], theoryTags: ['aeolian','minor'],
    key: { tonic: 'E', mode: 'aeolian' }, tempo: 70, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's09', name: 'Waltz for Nobody', description: 'A major in 3/4 — nostalgic and graceful.',
    moodTags: ['nostalgic','meditative'], theoryTags: ['ionian','major'],
    key: { tonic: 'A', mode: 'ionian' }, tempo: 138, timeSignature: { num: 3, den: 4 },
    sections: [
      { name: 'Waltz', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'A', quality: 'maj', bass: null, durationBeats: 3 },
          { root: 'E', quality: 'maj', bass: null, durationBeats: 3 },
          { root: 'F#', quality: 'min', bass: null, durationBeats: 3 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 3 },
        ] },
    ],
  },
  {
    id: 's10', name: 'Lullaby Drift', description: 'D major 6/8 — lilting and soft.',
    moodTags: ['dreamy','meditative'], theoryTags: ['ionian','major'],
    key: { tonic: 'D', mode: 'ionian' }, tempo: 60, timeSignature: { num: 6, den: 8 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'D', quality: 'maj', bass: null, durationBeats: 6 },
          { root: 'A', quality: 'maj', bass: null, durationBeats: 6 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 6 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 6 },
        ] },
    ],
  },
  {
    id: 's11', name: 'Blues Walk', description: 'A blues with that blue note.',
    moodTags: ['driving','playful'], theoryTags: ['blues'],
    key: { tonic: 'A', mode: 'blues' }, tempo: 95, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Head', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'A', quality: '7', bass: null, durationBeats: 4 },
          { root: 'D', quality: '7', bass: null, durationBeats: 4 },
          { root: 'A', quality: '7', bass: null, durationBeats: 4 },
          { root: 'E', quality: '7', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's12', name: 'Secondary Colors', description: 'C major with secondary dominants to colour each chord.',
    moodTags: ['playful','triumphant'], theoryTags: ['ionian','includes-secondary-dominant'],
    key: { tonic: 'C', mode: 'ionian' }, tempo: 100, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'A', quality: '7', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'G', quality: '7', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's13', name: 'Spanish Night', description: 'E Phrygian — dark, flamenco-adjacent.',
    moodTags: ['menacing','anxious'], theoryTags: ['phrygian'],
    key: { tonic: 'E', mode: 'phrygian' }, tempo: 116, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's14', name: 'Lydian Horizon', description: 'F Lydian — that #4 makes everything float.',
    moodTags: ['dreamy','triumphant'], theoryTags: ['lydian'],
    key: { tonic: 'F', mode: 'lydian' }, tempo: 88, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's15', name: 'Modal Groove', description: 'D Dorian groove — funk-adjacent.',
    moodTags: ['meditative','driving'], theoryTags: ['dorian','minor'],
    key: { tonic: 'D', mode: 'dorian' }, tempo: 100, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Groove', key: null, lengthInBars: 2, melody: [],
        progression: [
          { root: 'D', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's16', name: 'Harmonic Drama', description: 'A harmonic minor — dramatic leading-tone tension.',
    moodTags: ['anxious','menacing'], theoryTags: ['harmonic-minor'],
    key: { tonic: 'A', mode: 'harmonic-minor' }, tempo: 90, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'A', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'A', quality: 'min', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's17', name: 'Pentatonic Riff', description: 'E Mixolydian pentatonic rock energy.',
    moodTags: ['driving','triumphant'], theoryTags: ['mixolydian','major-pentatonic'],
    key: { tonic: 'E', mode: 'mixolydian' }, tempo: 130, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Riff', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'E', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'A', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's18', name: 'Bittersweet Resolve', description: 'C minor with a borrowed major IV lifting the mood.',
    moodTags: ['bittersweet','melancholy'], theoryTags: ['aeolian','borrowed-chord'],
    key: { tonic: 'C', mode: 'aeolian' }, tempo: 80, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'C', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'Ab', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's19', name: 'Pivot Point', description: 'C major pivoting to G major via a shared IV/I chord.',
    moodTags: ['nostalgic','playful'], theoryTags: ['ionian','includes-modulation'],
    key: { tonic: 'C', mode: 'ionian' }, tempo: 96, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
      { name: 'Chorus', key: { tonic: 'G', mode: 'ionian' }, lengthInBars: 4, melody: [],
        progression: [
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's20', name: 'Odd March', description: 'C major in 5/4 — Brubeck-style odd meter.',
    moodTags: ['triumphant','anxious'], theoryTags: ['ionian','major'],
    key: { tonic: 'C', mode: 'ionian' }, tempo: 108, timeSignature: { num: 5, den: 4 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 2, melody: [],
        progression: [
          { root: 'C', quality: 'maj', bass: null, durationBeats: 5 },
          { root: 'F', quality: 'maj', bass: null, durationBeats: 5 },
        ] },
    ],
  },
  {
    id: 's21', name: 'Singer-Songwriter', description: 'G major with a classic I–V–vi–IV loop.',
    moodTags: ['nostalgic','bittersweet'], theoryTags: ['ionian','major'],
    key: { tonic: 'G', mode: 'ionian' }, tempo: 78, timeSignature: { num: 4, den: 4 },
    sections: [
      { name: 'Verse', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'G', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'D', quality: 'maj', bass: null, durationBeats: 4 },
          { root: 'E', quality: 'min', bass: null, durationBeats: 4 },
          { root: 'C', quality: 'maj', bass: null, durationBeats: 4 },
        ] },
    ],
  },
  {
    id: 's22', name: 'Dark Waltz', description: 'D minor in 3/4 — brooding and romantic.',
    moodTags: ['melancholy','menacing'], theoryTags: ['aeolian','minor'],
    key: { tonic: 'D', mode: 'aeolian' }, tempo: 120, timeSignature: { num: 3, den: 4 },
    sections: [
      { name: 'Theme', key: null, lengthInBars: 4, melody: [],
        progression: [
          { root: 'D', quality: 'min', bass: null, durationBeats: 3 },
          { root: 'A', quality: 'min', bass: null, durationBeats: 3 },
          { root: 'Bb', quality: 'maj', bass: null, durationBeats: 3 },
          { root: 'A', quality: 'maj', bass: null, durationBeats: 3 },
        ] },
    ],
  },
]
