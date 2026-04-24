import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { Song, Section, Chord, MelodyNote, KeySignature } from '../types'
import type { Starter } from '../types'

function makeSection(name = 'Verse'): Section {
  return { id: uuidv4(), name, key: null, progression: [], melody: [], lengthInBars: 4 }
}

function makeSong(): Song {
  const s = makeSection()
  const now = new Date().toISOString()
  return {
    id: uuidv4(), name: 'Untitled Song', tempo: 100,
    timeSignature: { num: 4, den: 4 },
    key: { tonic: 'C', mode: 'ionian' },
    sections: [s], arrangement: [s.id],
    createdAt: now, updatedAt: now,
  }
}

function touch(song: Song): Song {
  return { ...song, updatedAt: new Date().toISOString() }
}

export type ToolTab = 'circle' | 'fretboard' | 'piano' | 'mode'

export interface State {
  songs: Song[]
  currentSongId: string
  focusedSectionId: string | null
  focusedChordId: string | null
  showRomanNumerals: boolean
  toolTab: ToolTab
  showStarters: boolean
  showExport: boolean
  melodySection: string | null   // section id open in melody view
  undoStack: Song[]
  redoStack: Song[]

  // Computed helpers
  song: () => Song
  section: (id?: string | null) => Section | null
  sectionKey: (id: string) => KeySignature

  // Mutations
  snapshot: () => void
  undo: () => void
  redo: () => void

  createSong: () => void
  loadStarter: (starter: Starter) => void
  deleteSong: (id: string) => void
  renameSong: (id: string, name: string) => void
  duplicateSong: (id: string) => void
  setSong: (id: string) => void
  updateSong: (patch: Partial<Pick<Song, 'name' | 'tempo' | 'timeSignature' | 'key'>>) => void

  addSection: (name?: string) => void
  updateSection: (id: string, patch: Partial<Omit<Section, 'id'>>) => void
  deleteSection: (id: string) => void
  duplicateSection: (id: string) => void
  reorderSections: (from: number, to: number) => void

  addChord: (sectionId: string, chord: Chord, at?: number) => void
  updateChord: (sectionId: string, chordId: string, patch: Partial<Chord>) => void
  deleteChord: (sectionId: string, chordId: string) => void
  reorderChords: (sectionId: string, from: number, to: number) => void
  moveChord: (fromSection: string, toSection: string, chordId: string, at?: number) => void

  addMelodyNote: (sectionId: string, note: MelodyNote) => void
  updateMelodyNote: (sectionId: string, noteId: string, patch: Partial<MelodyNote>) => void
  deleteMelodyNote: (sectionId: string, noteId: string) => void

  setFocusedSection: (id: string | null) => void
  setFocusedChord: (id: string | null) => void
  toggleRomanNumerals: () => void
  setToolTab: (tab: ToolTab) => void
  setShowStarters: (v: boolean) => void
  setShowExport: (v: boolean) => void
  setMelodySection: (id: string | null) => void
}

const seed = makeSong()

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      songs: [seed],
      currentSongId: seed.id,
      focusedSectionId: seed.sections[0].id,
      focusedChordId: null,
      showRomanNumerals: false,
      toolTab: 'circle',
      showStarters: true,
      showExport: false,
      melodySection: null,
      undoStack: [],
      redoStack: [],

      song: () => {
        const { songs, currentSongId } = get()
        return songs.find(s => s.id === currentSongId) ?? songs[0]
      },

      section: (id) => {
        const sid = id ?? get().focusedSectionId
        if (!sid) return null
        return get().song().sections.find(s => s.id === sid) ?? null
      },

      sectionKey: (id) => {
        const song = get().song()
        const sec = song.sections.find(s => s.id === id)
        return sec?.key ?? song.key
      },

      snapshot: () => {
        const current = get().song()
        set(s => ({
          undoStack: [...s.undoStack.slice(-49), JSON.parse(JSON.stringify(current))],
          redoStack: [],
        }))
      },

      undo: () => {
        const { undoStack } = get()
        if (!undoStack.length) return
        const prev = undoStack[undoStack.length - 1]
        const current = get().song()
        set(s => ({
          undoStack: s.undoStack.slice(0, -1),
          redoStack: [...s.redoStack, JSON.parse(JSON.stringify(current))],
          songs: s.songs.map(s2 => s2.id === prev.id ? prev : s2),
        }))
      },

      redo: () => {
        const { redoStack } = get()
        if (!redoStack.length) return
        const next = redoStack[redoStack.length - 1]
        const current = get().song()
        set(s => ({
          redoStack: s.redoStack.slice(0, -1),
          undoStack: [...s.undoStack, JSON.parse(JSON.stringify(current))],
          songs: s.songs.map(s2 => s2.id === next.id ? next : s2),
        }))
      },

      // --- Song-level ---
      updateSong: (patch) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id === s.currentSongId ? touch({ ...song, ...patch }) : song
          ),
        }))
      },

      setSong: (id) => {
        const song = get().songs.find(s => s.id === id)
        if (!song) return
        set({ currentSongId: id, focusedSectionId: song.sections[0]?.id ?? null })
      },

      createSong: () => {
        const song = makeSong()
        set(s => ({
          songs: [...s.songs, song],
          currentSongId: song.id,
          focusedSectionId: song.sections[0].id,
          undoStack: [], redoStack: [],
        }))
      },

      loadStarter: (starter) => {
        const sections: Section[] = starter.sections.map(sec => ({
          id: uuidv4(),
          name: sec.name,
          key: sec.key ?? null,
          lengthInBars: sec.lengthInBars,
          melody: sec.melody.map(n => ({ ...n, id: uuidv4() })),
          progression: sec.progression.map(c => ({ ...c, id: uuidv4() })),
        }))
        const now = new Date().toISOString()
        const song: Song = {
          id: uuidv4(),
          name: starter.name,
          tempo: starter.tempo,
          timeSignature: starter.timeSignature,
          key: starter.key,
          sections,
          arrangement: sections.map(s => s.id),
          createdAt: now, updatedAt: now,
        }
        set(s => ({
          songs: [...s.songs, song],
          currentSongId: song.id,
          focusedSectionId: sections[0]?.id ?? null,
          showStarters: false,
          undoStack: [], redoStack: [],
        }))
      },

      deleteSong: (id) => {
        set(s => {
          const rest = s.songs.filter(song => song.id !== id)
          if (!rest.length) {
            const fresh = makeSong()
            return { songs: [fresh], currentSongId: fresh.id, focusedSectionId: fresh.sections[0].id }
          }
          const newId = s.currentSongId === id ? rest[0].id : s.currentSongId
          return { songs: rest, currentSongId: newId }
        })
      },

      renameSong: (id, name) => {
        set(s => ({ songs: s.songs.map(song => song.id === id ? { ...song, name } : song) }))
      },

      duplicateSong: (id) => {
        const orig = get().songs.find(s => s.id === id)
        if (!orig) return
        const copy: Song = {
          ...JSON.parse(JSON.stringify(orig)),
          id: uuidv4(), name: orig.name + ' (copy)',
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        }
        set(s => ({ songs: [...s.songs, copy], currentSongId: copy.id }))
      },

      // --- Section-level ---
      addSection: (name = 'Section') => {
        get().snapshot()
        const sec = makeSection(name)
        set(s => ({
          songs: s.songs.map(song =>
            song.id === s.currentSongId
              ? touch({ ...song, sections: [...song.sections, sec], arrangement: [...song.arrangement, sec.id] })
              : song
          ),
          focusedSectionId: sec.id,
        }))
      },

      updateSection: (id, patch) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id === s.currentSongId
              ? touch({ ...song, sections: song.sections.map(sec => sec.id === id ? { ...sec, ...patch } : sec) })
              : song
          ),
        }))
      },

      deleteSection: (id) => {
        get().snapshot()
        set(s => {
          const song = s.songs.find(song => song.id === s.currentSongId)!
          const sections = song.sections.filter(sec => sec.id !== id)
          const arrangement = song.arrangement.filter(a => a !== id)
          const newFocus = sections[0]?.id ?? null
          return {
            songs: s.songs.map(song =>
              song.id === s.currentSongId ? touch({ ...song, sections, arrangement }) : song
            ),
            focusedSectionId: s.focusedSectionId === id ? newFocus : s.focusedSectionId,
          }
        })
      },

      duplicateSection: (id) => {
        get().snapshot()
        set(s => {
          const song = s.songs.find(song => song.id === s.currentSongId)!
          const orig = song.sections.find(sec => sec.id === id)
          if (!orig) return {}
          const copy: Section = {
            ...JSON.parse(JSON.stringify(orig)),
            id: uuidv4(), name: orig.name + ' (copy)',
            progression: orig.progression.map(c => ({ ...c, id: uuidv4() })),
            melody: orig.melody.map(n => ({ ...n, id: uuidv4() })),
          }
          const idx = song.sections.findIndex(sec => sec.id === id)
          const sections = [...song.sections]
          sections.splice(idx + 1, 0, copy)
          const arrIdx = song.arrangement.indexOf(id)
          const arrangement = [...song.arrangement]
          arrangement.splice(arrIdx + 1, 0, copy.id)
          return {
            songs: s.songs.map(song =>
              song.id === s.currentSongId ? touch({ ...song, sections, arrangement }) : song
            ),
            focusedSectionId: copy.id,
          }
        })
      },

      reorderSections: (from, to) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song => {
            if (song.id !== s.currentSongId) return song
            const sections = [...song.sections]
            const [removed] = sections.splice(from, 1)
            sections.splice(to, 0, removed)
            return touch({ ...song, sections, arrangement: sections.map(sec => sec.id) })
          }),
        }))
      },

      // --- Chord-level ---
      addChord: (sectionId, chord, at) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec => {
                if (sec.id !== sectionId) return sec
                const prog = [...sec.progression]
                at !== undefined ? prog.splice(at, 0, chord) : prog.push(chord)
                return { ...sec, progression: prog }
              }),
            })
          ),
        }))
      },

      updateChord: (sectionId, chordId, patch) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec =>
                sec.id !== sectionId ? sec : {
                  ...sec,
                  progression: sec.progression.map(c => c.id === chordId ? { ...c, ...patch } : c),
                }
              ),
            })
          ),
        }))
      },

      deleteChord: (sectionId, chordId) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec =>
                sec.id !== sectionId ? sec : {
                  ...sec,
                  progression: sec.progression.filter(c => c.id !== chordId),
                }
              ),
            })
          ),
        }))
      },

      reorderChords: (sectionId, from, to) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec => {
                if (sec.id !== sectionId) return sec
                const prog = [...sec.progression]
                const [removed] = prog.splice(from, 1)
                prog.splice(to, 0, removed)
                return { ...sec, progression: prog }
              }),
            })
          ),
        }))
      },

      moveChord: (fromSection, toSection, chordId, at) => {
        get().snapshot()
        set(s => {
          const song = s.songs.find(song => song.id === s.currentSongId)!
          const chord = song.sections.find(sec => sec.id === fromSection)?.progression.find(c => c.id === chordId)
          if (!chord) return {}
          return {
            songs: s.songs.map(song =>
              song.id !== s.currentSongId ? song : touch({
                ...song,
                sections: song.sections.map(sec => {
                  if (sec.id === fromSection) return { ...sec, progression: sec.progression.filter(c => c.id !== chordId) }
                  if (sec.id === toSection) {
                    const prog = [...sec.progression]
                    at !== undefined ? prog.splice(at, 0, chord) : prog.push(chord)
                    return { ...sec, progression: prog }
                  }
                  return sec
                }),
              })
            ),
          }
        })
      },

      // --- Melody ---
      addMelodyNote: (sectionId, note) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec =>
                sec.id !== sectionId ? sec : { ...sec, melody: [...sec.melody, note] }
              ),
            })
          ),
        }))
      },

      updateMelodyNote: (sectionId, noteId, patch) => {
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec =>
                sec.id !== sectionId ? sec : {
                  ...sec,
                  melody: sec.melody.map(n => n.id === noteId ? { ...n, ...patch } : n),
                }
              ),
            })
          ),
        }))
      },

      deleteMelodyNote: (sectionId, noteId) => {
        get().snapshot()
        set(s => ({
          songs: s.songs.map(song =>
            song.id !== s.currentSongId ? song : touch({
              ...song,
              sections: song.sections.map(sec =>
                sec.id !== sectionId ? sec : { ...sec, melody: sec.melody.filter(n => n.id !== noteId) }
              ),
            })
          ),
        }))
      },

      // --- UI state ---
      setFocusedSection: (id) => set({ focusedSectionId: id }),
      setFocusedChord: (id) => set({ focusedChordId: id }),
      toggleRomanNumerals: () => set(s => ({ showRomanNumerals: !s.showRomanNumerals })),
      setToolTab: (tab) => set({ toolTab: tab }),
      setShowStarters: (v) => set({ showStarters: v }),
      setShowExport: (v) => set({ showExport: v }),
      setMelodySection: (id) => set({ melodySection: id }),
    }),
    { name: 'composition-companion:v1' }
  )
)
