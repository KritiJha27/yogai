import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export function XpRing({ level, currentXp, nextXp, size = 96, showText = true }) {
  const pct = Math.min(100, Math.round((currentXp / nextXp) * 100))
  const r = (size - 16) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="url(#xpGrad)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
        <defs>
          <linearGradient id="xpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {showText ? (
          <>
            <span className="font-display text-2xl font-bold text-white">Lv {level}</span>
            <span className="text-[10px] text-slate-400">{currentXp}/{nextXp}</span>
          </>
        ) : (
          <span className="text-xs font-semibold text-accent-400">{pct}%</span>
        )}
      </div>
    </div>
  )
}

export function StatCard({ icon, label, value, sub, color = 'text-accent-400', gradient }) {
  return (
    <div className="glass rounded-3xl p-4">
      <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${gradient || 'from-accent-600/40 to-skyaccent/40'}`}>
        <span className={color}>{icon}</span>
      </div>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
      {sub && <p className="mt-1 text-[10px] text-slate-500">{sub}</p>}
    </div>
  )
}

export function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="glass-strong m-4 w-full max-w-md rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">{title}</h3>
              <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/10"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button onClick={() => onChange(!checked)} className="flex w-full items-center justify-between py-2 text-left">
      <div className="pr-4">
        <p className="font-medium text-white">{label}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <div className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent-600' : 'bg-white/10'}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-6' : 'left-1'}`} />
      </div>
    </button>
  )
}

export function DifficultyTag({ level, small }) {
  const map = {
    beginner: { label: '●', color: 'bg-sage-400 text-base-900' },
    intermediate: { label: '●', color: 'bg-gold-400 text-base-900' },
    advanced: { label: '●', color: 'bg-coral-400 text-base-900' }
  }
  const cfg = map[level] || map.beginner
  return (
    <span className={`chip ${cfg.color} ${small ? 'px-2 py-0.5 text-[10px]' : ''}`}>
      <span>{cfg.label}</span>
      <span className="capitalize">{level}</span>
    </span>
  )
}

export function BreathingCircle({ active }) {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <div className={`absolute inset-0 rounded-full bg-accent-600/30 ${active ? 'breathing' : ''}`} />
      <div className="absolute inset-3 rounded-full bg-accent-600/20" />
      <div className="absolute inset-6 rounded-full bg-gradient-to-br from-accent-500 to-skyaccent shadow-glow" />
    </div>
  )
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 py-16 text-center">
      <span className="mb-3 text-5xl">{icon}</span>
      <p className="font-display font-semibold text-white">{title}</p>
      {subtitle && <p className="mt-1 max-w-sm text-sm text-slate-400">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
