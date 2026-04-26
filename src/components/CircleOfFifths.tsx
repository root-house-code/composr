import { useState } from 'react'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { CIRCLE_MAJOR, CIRCLE_MINOR, RELATIVE_MINOR, pivotChords, noteToSemitone } from '../theory'
import { useHighlight } from '../store/highlight'
import Tooltip from './Tooltip'
import type { NoteName } from '../types'

const CX = 160, CY = 160, R_OUT = 130, R_MID = 95, R_IN = 62

const MODE_TIPS: Record<string, string> = {
  'ionian':          'Major — bright, uplifting (the standard Western scale)',
  'aeolian':         'Natural minor — darker, sadder',
  'dorian':          'Minor + raised 6th — jazzy, soulful',
  'phrygian':        'Minor + ♭2 — Spanish, exotic, tense',
  'lydian':          'Major + ♯4 — dreamy, floating',
  'mixolydian':      'Major + ♭7 — bluesy, rocking',
  'locrian':         'Diminished — very tense, unstable',
  'major-pentatonic':'5-note major scale (no 4th or 7th)',
  'minor-pentatonic':'5-note minor scale (no 2nd or 6th)',
}

function wedgePath(cx: number, cy: number, r1: number, r2: number, startAngle: number, endAngle: number): string {
  const toRad = (d: number) => (d - 90) * Math.PI / 180
  const a1 = toRad(startAngle), a2 = toRad(endAngle)
  const x1 = cx + r1 * Math.cos(a1), y1 = cy + r1 * Math.sin(a1)
  const x2 = cx + r2 * Math.cos(a1), y2 = cy + r2 * Math.sin(a1)
  const x3 = cx + r2 * Math.cos(a2), y3 = cy + r2 * Math.sin(a2)
  const x4 = cx + r1 * Math.cos(a2), y4 = cy + r1 * Math.sin(a2)
  const lg = endAngle - startAngle > 180 ? 1 : 0
  return `M${x1},${y1} L${x2},${y2} A${r2},${r2} 0 ${lg},1 ${x3},${y3} L${x4},${y4} A${r1},${r1} 0 ${lg},0 ${x1},${y1}Z`
}

function labelPos(cx: number, cy: number, r: number, angle: number) {
  const rad = (angle - 90) * Math.PI / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export default function CircleOfFifths() {
  const { song, focusedSectionId, sectionKey, updateSection } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    updateSection: s.updateSection,
  })))

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const currentKey = sectionKey(sectionId)
  const [hovered, setHovered] = useState<NoteName | null>(null)
  const { root: hlRoot } = useHighlight()

  const hoveredKey = hovered ? { tonic: hovered, mode: currentKey.mode } : null
  const pivots = hoveredKey ? pivotChords(currentKey, hoveredKey) : []

  function handleMajorClick(note: NoteName) {
    if (!sectionId) return
    if (note !== currentKey.tonic) {
      const section = song.sections.find(s => s.id === sectionId)
      if (section?.key) {
        updateSection(sectionId, { key: { tonic: note, mode: section.key.mode } })
      } else {
        updateSection(sectionId, { key: { tonic: note, mode: currentKey.mode } })
      }
    }
  }

  function handleMinorClick(note: NoteName) {
    if (!sectionId) return
    updateSection(sectionId, { key: { tonic: note, mode: 'aeolian' } })
  }

  const relMinor = RELATIVE_MINOR[currentKey.tonic] ?? '—'
  const modeTip = MODE_TIPS[currentKey.mode]

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      <div style={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', flexShrink: 0 }}>
        <svg
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          viewBox="0 0 320 320"
        >
          {CIRCLE_MAJOR.map((note, i) => {
            const angle = i * 30
            const isCurrent = noteToSemitone(note) === noteToSemitone(currentKey.tonic)
            const isHovered = note === hovered
            const isPivot = pivots.some(p => noteToSemitone(p) === noteToSemitone(note))
            const isHlit = hlRoot !== null && noteToSemitone(note) === hlRoot

            // Active key = velvet purple; pivot hint on hover
            const fillOuter = isCurrent ? '#6B47C9' : isPivot ? '#2A2520' : isHovered ? '#221E1A' : '#1A1714'
            const strokeOuter = isCurrent ? '#8B67E9' : isHlit ? '#6B47C9' : '#3A332C'

            const minorNote = CIRCLE_MINOR[i]
            const isCurrentMinor = currentKey.mode === 'aeolian' && noteToSemitone(minorNote) === noteToSemitone(currentKey.tonic)
            const fillInner = isCurrentMinor ? '#4A2E8A' : '#1A1714'

            const lp = labelPos(CX, CY, (R_OUT + R_MID) / 2, angle)
            const lm = labelPos(CX, CY, (R_MID + R_IN) / 2 + 2, angle)

            return (
              <g key={note}>
                <path
                  d={wedgePath(CX, CY, R_MID, R_OUT, angle - 14, angle + 14)}
                  fill={fillOuter} stroke={strokeOuter} strokeWidth={isHlit && !isCurrent ? 2 : 1}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleMajorClick(note)}
                  onMouseEnter={() => setHovered(note)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <title>{note} major{isCurrent ? ' (current key)' : ' — click to set key'}</title>
                </path>
                {isHlit && !isCurrent && (
                  <path
                    d={wedgePath(CX, CY, R_MID - 2, R_OUT + 2, angle - 14, angle + 14)}
                    fill="none" stroke="#6B47C9" strokeWidth={2} opacity={0.5}
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                <text
                  x={lp.x} y={lp.y}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={isCurrent ? 24 : 19}
                  fontWeight={isCurrent ? 700 : 500}
                  fill="#fff"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >{note}</text>

                <path
                  d={wedgePath(CX, CY, R_IN, R_MID, angle - 14, angle + 14)}
                  fill={fillInner} stroke="#3A332C" strokeWidth={1}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleMinorClick(minorNote)}
                >
                  <title>{minorNote} minor — click to set key</title>
                </path>
                <text
                  x={lm.x} y={lm.y}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={15}
                  fill={isCurrentMinor ? '#fff' : 'rgba(255,255,255,0.55)'}
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >{minorNote}m</text>
              </g>
            )
          })}

          <circle cx={CX} cy={CY} r={R_IN - 1} fill="#1A1714" stroke="#3A332C" strokeWidth={1} />
          <text x={CX} y={CY - 12} textAnchor="middle" dominantBaseline="middle"
            fontSize={30} fontWeight={700} fill="#E8E2D6"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {currentKey.tonic}
          </text>
          <g style={{ cursor: 'default' }}>
            {modeTip && <title>{modeTip}</title>}
            <text x={CX} y={CY + 14} textAnchor="middle" dominantBaseline="middle"
              fontSize={17} fill="rgba(255,255,255,0.55)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}>
              {currentKey.mode.replace('-', ' ')}
            </text>
          </g>
        </svg>
      </div>

      {/* Info panel */}
      <div style={{
        flexShrink: 0,
        padding: '6px 10px 8px',
        borderTop: '1px solid #3A332C',
        background: '#1A1714',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#E8E2D6', marginBottom: 4 }}>
          {currentKey.tonic}{' '}
          <Tooltip tip={modeTip ?? currentKey.mode}>
            <span style={{ cursor: 'default', borderBottom: '1px dotted #6B6357', color: '#A39B8C' }}>
              {currentKey.mode.replace('-', ' ')}
            </span>
          </Tooltip>
          <span style={{ fontWeight: 400, color: '#6B6357', margin: '0 6px' }}>·</span>
          <Tooltip tip="Relative minor: shares the same key signature as this major key, just starts on a different root">
            <span style={{ fontWeight: 400, color: '#A39B8C', cursor: 'default', borderBottom: '1px dotted #3A332C' }}>
              rel. {relMinor}m
            </span>
          </Tooltip>
        </div>
        <div style={{ fontSize: 12, minHeight: 16 }}>
          {hovered
            ? pivots.length > 0
              ? <Tooltip tip="Chords shared between both keys — ideal for smooth modulation">
                  <span style={{ color: '#E8E2D6', cursor: 'default' }}>
                    Pivot chords → {hovered}: {pivots.slice(0, 4).join(' · ')}
                  </span>
                </Tooltip>
              : <span style={{ color: '#A39B8C' }}>→ {hovered} (no shared chords)</span>
            : <span style={{ color: '#6B6357' }}>Hover a note to see pivot chords</span>
          }
        </div>
      </div>

    </div>
  )
}
