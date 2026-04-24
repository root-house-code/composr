# Composr — User Guide

Composr is an offline music theory workbench for guitarists. No account, no internet, no audio — just a fast tool for building chord progressions and sketching melody ideas.

---

## Getting started

Open Composr in your browser. You'll land on the **Starters Library** — a collection of 22 pre-built progressions sorted by mood. Click any card to load it as a new song, then make it your own. Or close the modal to start from scratch.

---

## The layout

```text
┌─────────────────────────────────────────────────────┐
│  AppHeader  (song name, key, tempo, time sig)       │
├───────────────────────────────────┬─────────────────┤
│                                   │  Chord Palette  │
│         Song Canvas               ├─────────────────┤
│   (your sections and chords)      │  Suggestions    │
├───────────────────────────────────┴─────────────────┤
│  Theory Tool  [ Circle of 5ths | Fretboard | Piano | Mode Wheel ]
└─────────────────────────────────────────────────────┘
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

1. **Type it** — use the text field at the bottom of any section card. Type chord symbols like `Am`, `G7`, `Cmaj7`, `F/A` and press Enter.
2. **Drag from palette** — the right sidebar shows all diatonic chords for the current key. Drag any chord into a section.
3. **Click from palette** — clicking a palette chord adds it to the focused section.

### Editing a chord

Right-click (or single-click) a chord tile to open the **Chord Editor** popover. You can change the root, quality, bass note (for slash chords), and duration in beats. Click outside to close.

### Reordering chords and sections

Drag chord tiles within a section to reorder them. Drag section cards horizontally to reorder sections.

### Roman numeral analysis

Toggle **I–VII** in the header to show Roman numerals on every chord tile. Color coding:

| Color  | Meaning              |
| ------ | -------------------- |
| Indigo | Diatonic             |
| Orange | Secondary dominant   |
| Purple | Borrowed             |
| Red    | Chromatic            |

---

## Theory tools (bottom strip)

### Circle of Fifths

Shows all 12 major keys arranged in fifths. The current key is highlighted in indigo. Hover a key to see **pivot chords** — chords shared between your key and the target, useful for smooth modulations. Click an outer wedge to change the section key; click the inner ring to set a relative minor key.

### Fretboard

Visualises the current scale across all 6 strings, 15 frets. Toggle between **notes**, **intervals**, and **off** overlays. Enable **pentatonic** to highlight pentatonic subset notes in purple.

Click individual frets to select them (they turn green). Once you've selected 2+ notes, click **Use chord** to add the root as a chord to the focused section.

### Piano Keyboard

Three-octave keyboard with scale notes highlighted. Tonic is shown in indigo/blue; other scale notes in dark blue. Click keys to select them, then **Add chord** to capture the selection.

### Mode Wheel

The left SVG shows the 7 diatonic modes as a colour wheel — click any segment to switch to that mode. The right list shows all 16 available modes with short descriptions. Click any row to switch.

---

## Melody Sketchpad

Click the **♩** button on any section card to open the piano roll for that section. The grid rows are pitches (C3–C6); columns are beats.

- Click a cell to place a note; click again to remove it.
- Scale notes are highlighted; chord tones are shown in darker blue.
- Use **Suggest motif** to auto-generate a 4-note phrase from the scale.

---

## Suggestion Panel

The right sidebar shows **What comes next?** — ranked chord suggestions based on the last chord in the focused section. Groups:

- **Strong moves** — leading-tone resolutions, authentic cadences
- **Secondary dominant** — V/x chords for colour
- **Borrowed** — chords from the parallel mode
- **Diatonic** — standard in-key options
- **Chromatic** — outside colours

Click any suggestion to add it to the section.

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

- Each section can have its own key. Set it by clicking a key in the Circle of Fifths while that section is focused (click the section card to focus it).
- The melody ribbon at the bottom of a section card is a visual summary — open the full sketchpad with ♩.
- All data is saved automatically to your browser's local storage. Nothing is sent anywhere.
