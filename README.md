# Jam — User Guide

Jam is an offline music theory workbench for guitarists and songwriters. No account, no internet, no audio — just a fast tool for building chord progressions and sketching melody ideas.

---

## Getting started

Open Jam in your browser. You'll land on the **Starters Library** — a collection of pre-built progressions sorted by mood. Click any card to load it as a new song, then make it your own. Or close the modal to start from scratch.

---

## The layout

```text
┌──────────────────────────────────────────────────────────────┐
│  AppHeader  (song name, key, tempo, time sig, export)        │
├──────────────┬───────────────────────────────────────────────┤
│              │                                               │
│  Circle of   │           Song Canvas                        │
│  Fifths      │   (section cards with chord progressions)    │
│              │                                               │
│  Mode Wheel  ├───────────────────┬───────────────────────────┤
│              │  Chord Palette    │  What Comes Next?         │
├──────────────┴───────────────────┴───────────────────────────┤
│  Fretboard                       │  Piano Keyboard           │
└──────────────────────────────────┴───────────────────────────┘
```

---

## Building a song

### Setting the key and tempo

In the header, click the key display (e.g. **C Ionian**) to open the key picker. Choose a root note and a mode. The theory tools and chord palette update instantly.

Change tempo with the BPM number field. Change time signature with the dropdown.

### Adding sections

Click the **+** button at the right end of the song canvas to add a section (Verse, Chorus, Bridge, etc.). Each section can have its own key override — useful for songs that modulate.

Double-click a section name to rename it.

### Adding chords

Three ways:

1. **Type it** — use the **Add a chord** field in any section card header. Type chord symbols like `Am`, `G7`, `Cmaj7`, `F/A` and press Enter or click **Add**.
2. **Drag from palette** — the Chord Palette shows all diatonic and borrowed chords for the current key. Drag any tile into a section.
3. **Click from palette or suggestions** — clicking a tile adds it to the focused section.

### Editing a chord

Click a chord tile to open the **Chord Editor** popover. Change the root, quality, bass note (slash chords), and duration in beats. Click outside to close.

### Reordering chords

Drag chord tiles within a section to reorder them. Drag the handle at the top of a tile.

### Resizing chords

Drag the right edge of a chord tile to change its beat duration. It snaps to beat and measure boundaries.

### Roman numeral analysis

Toggle **Numerals** in the header to show Roman numerals on every chord tile. Color coding:

| Color  | Meaning            |
| ------ | ------------------ |
| Indigo | Diatonic           |
| Gold   | Secondary dominant |
| Teal   | Borrowed           |
| Purple | Chromatic          |

---

## Chord Palette

Located to the left of the **What Comes Next?** panel. Shows diatonic chords (built from the current key) and borrowed chords (taken from the parallel minor/major). Click or drag any tile to add it to the focused section.

---

## What Comes Next?

Shows ranked chord suggestions based on the last chord in the focused section, grouped by function:

- **Strong** — V→I-type resolutions, the most satisfying moves
- **Sec. Dom** — secondary dominant (V/x) chords that pull toward a target
- **Borrowed** — chords from the parallel mode for color and contrast
- **Diatonic** — standard in-key options
- **Chromatic** — outside colors and surprise moves

Click any suggestion to append it to the section.

---

## Theory tools (bottom strip)

### Circle of Fifths

Shows all 12 major keys arranged in fifths (left sidebar). The current key is highlighted in indigo. Hover a key to see **pivot chords** — chords shared between your key and the target, useful for smooth modulations. Click an outer wedge to change the section key; click the inner ring to set a relative minor key.

### Fretboard

Visualises the current scale across all 6 strings, 15 frets. Toggle between **notes**, **intervals**, and **off** overlays. Enable **pentatonic** to highlight the pentatonic subset in purple.

Click individual fret positions to select them. Once 2+ notes are selected, click **Use chord** to add the root as a chord to the focused section.

### Piano Keyboard

Two-octave keyboard with scale notes highlighted. The tonic is shown in indigo; other scale tones have hollow circle indicators. Hover any key to cross-highlight matching notes on the fretboard and in chord tiles.

### Mode Wheel

Shows the 7 diatonic modes as a colour wheel — click any segment to switch to that mode. The list on the right shows all available modes with short descriptions.

---

## Melody builder

Each section card has an inline melody ribbon (piano roll). Click any cell to place a note; click again to remove it. The grid rows correspond to pitches — white-key rows are slightly lighter, black-key rows slightly darker, mirroring a piano keyboard.

Click **Suggest motif** to auto-generate a 4-note phrase from the current scale.

---

## Highlighting

Hover any chord tile (in a section, the palette, or the suggestions panel) to highlight matching notes across the fretboard and piano. Hover a note on the fretboard or piano to highlight that pitch class everywhere. The color of the ring indicates the chord's harmonic function.

---

## Multiple songs

Click the song name in the header to open the song list. Switch between songs or create a new one with **+ New song**.

---

## Export

Click **Export** in the header to open the export dialog.

- **Print / PDF** — opens a print-ready chord chart in a new tab.
- **Download .txt** — saves a plain-text chord chart.
- **Download .song.json** — saves the full song data as JSON (useful for backup or sharing).

---

## Keyboard shortcuts

| Shortcut                       | Action |
| ------------------------------ | ------ |
| Ctrl + Z                       | Undo   |
| Ctrl + Y  or  Ctrl + Shift + Z | Redo   |

Up to 50 undo steps are kept per song session.

---

## Tips

- Each section can have its own key. Click a key in the Circle of Fifths while that section is focused (click the section card first) to set a local key override.
- All data is saved automatically to your browser's local storage. Nothing is sent anywhere.
- Use the **Chord Palette** for chords you know you want; use **What Comes Next?** when you want Jam to suggest the next move.
