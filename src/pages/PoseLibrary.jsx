import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Play, ChevronRight } from 'lucide-react'
import { POSES, CATEGORIES, localize } from '../data/poses'
import { Modal, DifficultyTag } from '../components/ui'

const FILTERS = ['all', 'strength', 'flexibility', 'balance', 'relaxation']

export default function PoseLibrary() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const lang = i18n.language
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    let list = POSES
    if (filter !== 'all') list = list.filter((p) => p.category === filter)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((p) =>
        localize(p.label, lang).toLowerCase().includes(q) ||
        p.sanskrit.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      )
    }
    return list
  }, [query, filter, lang])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-white">{t('library.title')}</h1>
        <p className="text-sm text-slate-400">{t('library.subtitle')}</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('library.search')}
          className="input pl-11"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip transition-all ${filter === f ? 'bg-accent-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
          >
            {f === 'all' ? t('library.all') : `${CATEGORIES[f]?.[lang]}`}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence>
          {filtered.map((p, i) => (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
              onClick={() => setSelected(p)}
              className="card group flex flex-col items-center gap-2 p-5 text-center hover:border-accent-600/50"
            >
              <span className="text-4xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">{p.icon}</span>
              <div>
                <p className="font-semibold text-white">{localize(p.label, lang)}</p>
                <p className="text-xs italic text-slate-500">{p.sanskrit}</p>
              </div>
              <div className="mt-auto flex items-center gap-2">
                <span className="chip" style={{ color: CATEGORIES[p.category]?.color, background: `${CATEGORIES[p.category]?.color}18` }}>{CATEGORIES[p.category]?.[lang]}</span>
                <DifficultyTag level={p.difficulty} small />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {!filtered.length && (
        <div className="py-16 text-center text-slate-400">
          <X size={28} className="mx-auto mb-2" />
          {t('library.noResults')}
        </div>
      )}

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="">
        {selected && (
          <div>
            <div className="flex items-center gap-4">
              <span className="text-5xl">{selected.icon}</span>
              <div>
                <h3 className="font-display text-xl font-bold text-white">{localize(selected.label, lang)}</h3>
                <p className="text-sm italic text-slate-400">{selected.sanskrit}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip" style={{ color: CATEGORIES[selected.category]?.color, background: `${CATEGORIES[selected.category]?.color}18` }}>{CATEGORIES[selected.category]?.[lang]}</span>
              <DifficultyTag level={selected.difficulty} />
              <span className="chip bg-white/5 text-slate-300">⏱ {selected.defaultHold}{t('common.minutes')}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">{localize(selected.description, lang)}</p>

            <div className="mt-4 rounded-2xl bg-accent-600/10 p-4">
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-accent-400">{t('library.steps')}</p>
              <p className="text-sm leading-relaxed text-slate-200">{localize(selected.cue, lang)}</p>
            </div>

            <button
              onClick={() => { setSelected(null); navigate(`/practice/${selected.id}`) }}
              className="btn-primary mt-5 w-full"
            >
              <Play size={18} /> {t('library.practice')}
            </button>
            <button onClick={() => setSelected(null)} className="btn-ghost mt-2 w-full"><ChevronRight size={16} /> {t('common.close')}</button>
          </div>
        )}
      </Modal>
    </div>
  )
}
