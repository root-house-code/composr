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

const MODE_COLORS: Partial<Record<Mode, string>> = {
  'ionian':      '#4f46e5',
  'dorian':      '#0891b2',
  'phrygian':    '#7c3aed',
  'lydian':      '#059669',
  'mixolydian':  '#d97706',
  'aeolian':     '#4b5563',
  'locrian':     '#991b1b',
  'harmonic-minor': '#be185d',
  'melodic-minor':  '#2563eb',
  'blues':          '#b45309',
}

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

  const CX = 120, CY = 120, R = 100
  const diatonicCount = DIATONIC_7.length
  const sliceAngle = 360 / diatonicCount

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
    return { x: CX + R * 0.65 * Math.cos(rad), y: CY + R * 0.65 * Math.sin(rad) }
  }

  return (
    <div className="flex items-start gap-6 h-full px-4 py-3 overflow-y-auto">
      {/* SVG Wheel (diatonic modes only) */}
      <div className="flex-shrink-0">
        <div className="text-xs text-slate-500 mb-2 text-center">Diatonic modes</div>
        <svg width={240} height={240} viewBox="0 0 240 240">
          {DIATONIC_7.map((mode, i) => {
            const isCurrent = key.mode === mode
            const color = MODE_COLORS[mode] ?? '#374151'
            const lp = labelPos(i)
            const shortName = MODE_NAMES[mode].split(' ')[0]

            return (
              <g key={mode} className="cursor-pointer" onClick={() => setMode(mode)}>
                <path d={wedgePath(i)}
                  fill={isCurrent ? color : '#1a1e2e'}
                  stroke="#0d1117" strokeWidth={2}
                  className="transition-all hover:brightness-125"
                />
                <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle"
                  fontSize={isCurrent ? 11 : 9}
                  fontWeight={isCurrent ? 700 : 400}
                  fill={isCurrent ? '#fff' : '#64748b'}
                  className="pointer-events-none select-none"
                >{shortName}</text>
              </g>
            )
          })}
          <circle cx={CX} cy={CY} r={28} fill="#0d1117" stroke="#1a1e2e" strokeWidth={1} />
          <text x={CX} y={CY - 5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#e2e8f0">
            {key.tonic}
          </text>
          <text x={CX} y={CY + 9} textAnchor="middle" fontSize={8} fill="#64748b">
            {key.mode.split('-')[0]}
          </text>
        </svg>
      </div>

      {/* Mode list */}
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        {ALL_MODES.map(mode => {
          const isCurrent = key.mode === mode
          const color = MODE_COLORS[mode] ?? '#374151'
          return (
            <button
              key={mode}
              className={`flex items-start gap-2 px-2 py-1.5 rounded text-left transition-colors ${isCurrent ? 'bg-[#1e2433] border border-indigo-600/40' : 'hover:bg-[#1a1e2e]'}`}
              onClick={() => setMode(mode)}
            >
              <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ background: isCurrent ? color : '#2d3348' }} />
              <div>
                <div className={`text-xs font-medium ${isCurrent ? 'text-slate-200' : 'text-slate-400'}`}>
                  {MODE_NAMES[mode]}
                </div>
                <div className="text-[10px] text-slate-600 leading-tight">{MODE_DESCRIPTIONS[mode]}</div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
