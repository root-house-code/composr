import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { MODE_NAMES, MODE_DESCRIPTIONS } from '../theory'
import type { Mode } from '../types'

const ALL_MODES: Mode[] = [
  'ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian',
  'harmonic-minor','melodic-minor',
  'dorian-b2','lydian-dominant','phrygian-dominant','mixolydian-b6',
  'major-pentatonic','minor-pentatonic','blues',
]

const DIATONIC_7: Mode[] = ['ionian','dorian','phrygian','lydian','mixolydian','aeolian','locrian']

// Compact wheel sized for the 288px (w-72) sidebar
const CX = 88, CY = 88, R = 72

export default function ModeWheel() {
  const { song, focusedSectionId, sectionKey, updateSection } = useStore(useShallow((s: State) => ({
    song: s.song(),
    focusedSectionId: s.focusedSectionId,
    sectionKey: s.sectionKey,
    updateSection: s.updateSection,
  })))

  const sectionId = focusedSectionId ?? song.sections[0]?.id ?? ''
  const key = sectionKey(sectionId)

  function setMode(mode: Mode) {
    if (!sectionId) return
    const section = song.sections.find(s => s.id === sectionId)
    const currentKey = section?.key ?? song.key
    updateSection(sectionId, { key: { tonic: currentKey.tonic, mode } })
  }

  const sliceAngle = 360 / DIATONIC_7.length

  function wedgePath(i: number): string {
    const toRad = (d: number) => (d - 90) * Math.PI / 180
    const start = toRad(i * sliceAngle - sliceAngle / 2)
    const end   = toRad(i * sliceAngle + sliceAngle / 2)
    const x1 = CX + R * Math.cos(start), y1 = CY + R * Math.sin(start)
    const x2 = CX + R * Math.cos(end),   y2 = CY + R * Math.sin(end)
    return `M${CX},${CY} L${x1},${y1} A${R},${R} 0 0,1 ${x2},${y2} Z`
  }

  function labelPos(i: number): { x: number; y: number } {
    const rad = (i * sliceAngle - 90) * Math.PI / 180
    return { x: CX + R * 0.64 * Math.cos(rad), y: CY + R * 0.64 * Math.sin(rad) }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 flex flex-col items-center px-2 pt-1">
        <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6B6357', marginBottom: 2 }}>
          Diatonic modes
        </div>
        <svg width={176} height={176} viewBox="0 0 176 176">
          {DIATONIC_7.map((mode, i) => {
            const isCurrent = key.mode === mode
            const lp = labelPos(i)
            const shortName = MODE_NAMES[mode].split(' ')[0]
            return (
              <g key={mode} className="cursor-pointer" onClick={() => setMode(mode)}>
                <path d={wedgePath(i)}
                  fill={isCurrent ? '#6B47C9' : '#221E1A'}
                  stroke="#1A1714" strokeWidth={2}
                  className="transition-all hover:brightness-125"
                />
                <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle"
                  fontSize={isCurrent ? 9.5 : 8}
                  fontWeight={isCurrent ? 700 : 400}
                  fill={isCurrent ? '#fff' : '#6B6357'}
                  className="pointer-events-none select-none"
                >{shortName}</text>
              </g>
            )
          })}
          <circle cx={CX} cy={CY} r={24} fill="#1A1714" stroke="#221E1A" strokeWidth={1} />
          <text x={CX} y={CY - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#E8E2D6">
            {key.tonic}
          </text>
          <text x={CX} y={CY + 8} textAnchor="middle" fontSize={7.5} fill="#6B6357">
            {key.mode.split('-')[0]}
          </text>
        </svg>
      </div>

      {/* Scrollable mode list */}
      <div className="flex-1 overflow-y-auto min-h-0 px-1.5 pb-2">
        {ALL_MODES.map(mode => {
          const isCurrent = key.mode === mode
          return (
            <button
              key={mode}
              className="flex items-start gap-2 w-full px-2 py-1 rounded text-left transition-colors"
              style={{
                background: isCurrent ? '#2A2520' : 'transparent',
                border: isCurrent ? '1px solid #6B47C9' : '1px solid transparent',
              }}
              onClick={() => setMode(mode)}
            >
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5"
                style={{ background: isCurrent ? '#6B47C9' : '#3A332C' }} />
              <div className="min-w-0">
                <div style={{ fontSize: 11, fontWeight: 500, color: isCurrent ? '#E8E2D6' : '#A39B8C' }}>
                  {MODE_NAMES[mode]}
                </div>
                <div style={{ fontSize: 10, lineHeight: 1.3, color: '#6B6357' }}>
                  {MODE_DESCRIPTIONS[mode]}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
