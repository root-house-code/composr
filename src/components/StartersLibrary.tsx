import { useState } from 'react'
import { useStore } from '../store'
import type { State } from '../store'
import { useShallow } from 'zustand/react/shallow'
import { STARTERS, MOOD_TAGS } from '../data/starters'
import type { Starter } from '../types'

export default function StartersLibrary() {
  const { setShowStarters, loadStarter } = useStore(useShallow((s: State) => ({
    setShowStarters: s.setShowStarters,
    loadStarter: s.loadStarter,
  })))

  const [selectedMoods, setSelectedMoods] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  function toggleMood(m: string) {
    setSelectedMoods(prev => {
      const next = new Set(prev)
      if (next.has(m)) next.delete(m)
      else next.add(m)
      return next
    })
  }

  const filtered = STARTERS.filter(s => {
    if (selectedMoods.size > 0 && !s.moodTags.some(m => selectedMoods.has(m))) return false
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.description.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const MOOD_COLORS: Record<string, string> = {
    melancholy: 'border-blue-700 text-blue-300',
    driving: 'border-red-700 text-red-300',
    dreamy: 'border-purple-700 text-purple-300',
    anxious: 'border-yellow-700 text-yellow-300',
    triumphant: 'border-yellow-600 text-yellow-200',
    playful: 'border-green-700 text-green-300',
    meditative: 'border-teal-700 text-teal-300',
    menacing: 'border-red-900 text-red-400',
    nostalgic: 'border-orange-700 text-orange-300',
    bittersweet: 'border-pink-700 text-pink-300',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="w-full max-w-3xl mx-4 bg-[#1e2433] border border-[#2d3348] rounded-xl shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3348]">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Starters</h2>
            <p className="text-xs text-slate-500 mt-0.5">Pick a starting point and make it yours.</p>
          </div>
          <button onClick={() => setShowStarters(false)} className="text-slate-500 hover:text-slate-300 text-xl leading-none">✕</button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-[#2d3348] flex-shrink-0">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search starters…"
            className="w-full mb-3 bg-[#0d1117] border border-[#2d3348] rounded px-3 py-1.5 text-sm text-slate-300 placeholder-slate-600 outline-none focus:border-indigo-500"
          />
          <div className="flex flex-wrap gap-1.5">
            {MOOD_TAGS.map(m => (
              <button
                key={m}
                className={`px-2.5 py-0.5 rounded-full text-xs border transition-colors ${
                  selectedMoods.has(m)
                    ? `${MOOD_COLORS[m] ?? 'border-indigo-600 text-indigo-300'} bg-opacity-20 bg-indigo-950`
                    : 'border-[#2d3348] text-slate-500 hover:border-slate-500 hover:text-slate-300'
                }`}
                onClick={() => toggleMood(m)}
              >{m}</button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-y-auto flex-1 p-4">
          {filtered.length === 0 ? (
            <div className="text-center text-slate-600 text-sm py-8">No starters match your filters.</div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filtered.map(starter => (
                <StarterCard key={starter.id} starter={starter} moodColors={MOOD_COLORS} onSelect={() => loadStarter(starter)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StarterCard({ starter, moodColors, onSelect }: { starter: Starter; moodColors: Record<string, string>; onSelect: () => void }) {
  return (
    <button
      className="text-left p-4 rounded-lg bg-[#161b27] border border-[#2d3348] hover:border-indigo-500/60 hover:bg-[#1a1e2e] transition-colors group"
      onClick={onSelect}
    >
      <div className="font-medium text-slate-200 group-hover:text-white text-sm mb-1">{starter.name}</div>
      <div className="text-xs text-slate-500 mb-2 leading-relaxed">{starter.description}</div>
      <div className="flex items-center gap-2 text-[10px] text-slate-600 mb-2">
        <span>{starter.key.tonic} {starter.key.mode.replace('-', ' ')}</span>
        <span>·</span>
        <span>♩={starter.tempo}</span>
        <span>·</span>
        <span>{starter.timeSignature.num}/{starter.timeSignature.den}</span>
        <span>·</span>
        <span>{starter.sections.length} {starter.sections.length === 1 ? 'section' : 'sections'}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {starter.moodTags.map(m => (
          <span
            key={m}
            className={`px-1.5 py-0.5 rounded-full text-[10px] border ${moodColors[m] ?? 'border-slate-700 text-slate-400'}`}
          >{m}</span>
        ))}
      </div>
    </button>
  )
}
