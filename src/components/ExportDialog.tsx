import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { chordSymbol, romanNumeral } from '../theory'

export default function ExportDialog() {
  const { song, setShowExport } = useStore(useShallow((s: State) => ({
    song: s.song(),
    setShowExport: s.setShowExport,
  })))

  function buildChordChart(): string {
    const ts = `${song.timeSignature.num}/${song.timeSignature.den}`
    const lines: string[] = [
      `${song.name}`,
      `Key: ${song.key.tonic} ${song.key.mode.replace('-', ' ')}  |  Tempo: ${song.tempo} BPM  |  Time: ${ts}`,
      '═'.repeat(60),
    ]

    song.sections.forEach(section => {
      const key = section.key ?? song.key
      lines.push('')
      lines.push(`[${section.name}]${section.key ? ` (${section.key.tonic} ${section.key.mode.replace('-', ' ')})` : ''}`)

      if (section.progression.length === 0) {
        lines.push('  (empty)')
        return
      }

      const beatsPerBar = song.timeSignature.num
      let bar: string[] = []
      let barBeats = 0
      const bars: string[][] = []

      section.progression.forEach(chord => {
        const sym = chordSymbol(chord)
        const rn = romanNumeral(chord, key)
        const entry = `${sym}(${rn})`
        bar.push(entry)
        barBeats += chord.durationBeats
        if (barBeats >= beatsPerBar) {
          bars.push(bar)
          bar = []
          barBeats = 0
        }
      })
      if (bar.length) bars.push(bar)

      const LINE_BARS = 4
      for (let i = 0; i < bars.length; i += LINE_BARS) {
        const chunk = bars.slice(i, i + LINE_BARS)
        lines.push('  | ' + chunk.map(b => b.join(' ')).join(' | ') + ' |')
      }
    })

    lines.push('')
    lines.push('═'.repeat(60))
    return lines.join('\n')
  }

  function downloadText() {
    const text = buildChordChart()
    const blob = new Blob([text], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${song.name.replace(/[^a-z0-9]/gi, '_')}_chords.txt`
    a.click()
  }

  function downloadJSON() {
    const json = JSON.stringify(song, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${song.name.replace(/[^a-z0-9]/gi, '_')}.song.json`
    a.click()
  }

  function printChart() {
    const text = buildChordChart()
    const html = `<!DOCTYPE html><html><head><title>${song.name}</title>
      <style>body{font-family:monospace;font-size:14px;padding:2rem;white-space:pre;}</style>
      </head><body>${text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</body></html>`
    const w = window.open('', '_blank')
    if (w) { w.document.write(html); w.document.close(); w.print() }
  }

  const chart = buildChordChart()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-2xl mx-4 bg-[#1e2433] border border-[#2d3348] rounded-xl shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3348]">
          <h2 className="text-lg font-semibold text-slate-100">Export — {song.name}</h2>
          <button onClick={() => setShowExport(false)} className="text-slate-500 hover:text-slate-300 text-xl">✕</button>
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-y-auto p-4">
          <pre className="bg-[#0d1117] rounded-lg p-4 text-xs text-slate-300 font-mono leading-relaxed whitespace-pre-wrap border border-[#2d3348]">
            {chart}
          </pre>
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-5 py-4 border-t border-[#2d3348]">
          <button
            className="flex-1 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            onClick={printChart}
          >Print / PDF</button>
          <button
            className="flex-1 py-2 rounded bg-[#252b3b] hover:bg-[#2d3348] text-slate-300 text-sm transition-colors"
            onClick={downloadText}
          >Download .txt</button>
          <button
            className="flex-1 py-2 rounded bg-[#252b3b] hover:bg-[#2d3348] text-slate-300 text-sm transition-colors"
            onClick={downloadJSON}
          >Download .song.json</button>
        </div>
      </div>
    </div>
  )
}
