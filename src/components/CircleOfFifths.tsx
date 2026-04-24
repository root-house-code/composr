import { useState } from 'react'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { CIRCLE_MAJOR, CIRCLE_MINOR, RELATIVE_MINOR, pivotChords, noteToSemitone } from '../theory'
import type { NoteName } from '../types'

const CX = 160, CY = 160, R_OUT = 130, R_MID = 95, R_IN = 62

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

  const hoveredKey = hovered ? { tonic: hovered, mode: currentKey.mode } : null
  const pivots = hoveredKey ? pivotChords(currentKey, hoveredKey) : []

  function handleMajorClick(note: NoteName) {
    if (!sectionId) return
    // Change section key (or song key if no override)
    if (note !== currentKey.tonic) {
      const section = song.sections.find(s => s.id === sectionId)
      if (section?.key) {
        updateSection(sectionId, { key: { tonic: note, mode: section.key.mode } })
      } else {
        // Update song-level key via updateSection override
        updateSection(sectionId, { key: { tonic: note, mode: currentKey.mode } })
      }
    }
  }

  function handleMinorClick(note: NoteName) {
    if (!sectionId) return
    updateSection(sectionId, { key: { tonic: note, mode: 'aeolian' } })
  }

  return (
    <div className="flex items-center justify-center h-full gap-6 px-4">
      <svg width={320} height={320} viewBox="0 0 320 320">
        {CIRCLE_MAJOR.map((note, i) => {
          const angle = i * 30
          const isCurrent = noteToSemitone(note) === noteToSemitone(currentKey.tonic)
          const isHovered = note === hovered
          const isPivot = pivots.some(p => noteToSemitone(p) === noteToSemitone(note))

          const fillOuter = isCurrent ? '#4f46e5' : isPivot ? '#1e3a5f' : isHovered ? '#252b3b' : '#161b27'
          const strokeOuter = isCurrent ? '#6366f1' : '#2d3348'

          const minorNote = CIRCLE_MINOR[i]
          const isCurrentMinor = currentKey.mode === 'aeolian' && noteToSemitone(minorNote) === noteToSemitone(currentKey.tonic)
          const fillInner = isCurrentMinor ? '#4338ca' : '#0d1117'

          const lp = labelPos(CX, CY, (R_OUT + R_MID) / 2, angle)
          const lm = labelPos(CX, CY, (R_MID + R_IN) / 2 + 2, angle)

          return (
            <g key={note}>
              {/* Major wedge */}
              <path
                d={wedgePath(CX, CY, R_MID, R_OUT, angle - 14, angle + 14)}
                fill={fillOuter} stroke={strokeOuter} strokeWidth={1}
                className="cursor-pointer transition-all"
                onClick={() => handleMajorClick(note)}
                onMouseEnter={() => setHovered(note)}
                onMouseLeave={() => setHovered(null)}
              />
              <text
                x={lp.x} y={lp.y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={isCurrent ? 13 : 11}
                fontWeight={isCurrent ? 700 : 400}
                fill={isCurrent ? '#fff' : '#94a3b8'}
                className="pointer-events-none select-none"
              >{note}</text>

              {/* Minor wedge */}
              <path
                d={wedgePath(CX, CY, R_IN, R_MID, angle - 14, angle + 14)}
                fill={fillInner} stroke="#1a1e2e" strokeWidth={1}
                className="cursor-pointer"
                onClick={() => handleMinorClick(minorNote)}
              />
              <text
                x={lm.x} y={lm.y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={9}
                fill={isCurrentMinor ? '#a5b4fc' : '#475569'}
                className="pointer-events-none select-none"
              >{minorNote}m</text>
            </g>
          )
        })}

        {/* Center label */}
        <circle cx={CX} cy={CY} r={R_IN - 1} fill="#0d1117" stroke="#1a1e2e" strokeWidth={1} />
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill="#e2e8f0">
          {currentKey.tonic}
        </text>
        <text x={CX} y={CY + 9} textAnchor="middle" fontSize={9} fill="#64748b">
          {currentKey.mode.replace('-', ' ')}
        </text>
      </svg>

      {/* Info panel */}
      <div className="text-xs text-slate-500 w-36 flex flex-col gap-2">
        <div>
          <div className="text-slate-400 font-medium mb-1">{currentKey.tonic} {currentKey.mode.replace('-', ' ')}</div>
          <div>Relative minor: {RELATIVE_MINOR[currentKey.tonic] ?? '—'}</div>
        </div>
        {hovered && (
          <div className="border-t border-[#2d3348] pt-2">
            <div className="text-slate-400 mb-1">Hover: {hovered}</div>
            {pivots.length > 0 && (
              <>
                <div className="text-slate-500 mb-0.5">Pivot chords:</div>
                {pivots.map(p => (
                  <div key={p} className="text-indigo-400">{p}</div>
                ))}
              </>
            )}
          </div>
        )}
        <div className="border-t border-[#2d3348] pt-2 text-[10px] text-slate-600">
          Click outer ring to change key.<br/>
          Click inner ring for relative minor.
        </div>
      </div>
    </div>
  )
}
