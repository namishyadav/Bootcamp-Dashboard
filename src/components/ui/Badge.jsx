const variants = {
  success: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  danger:  'bg-rose-500/10    text-rose-400    border border-rose-500/20',
  warning: 'bg-amber-500/10   text-amber-400   border border-amber-500/20',
  info:    'bg-brand-500/10   text-brand-400   border border-brand-500/20',
  neutral: 'bg-slate-100 text-slate-600 border border-slate-200',
}

export default function Badge({ children, variant = 'neutral' }) {
  return (
    <span className={`badge ${variants[variant]}`}>
      {children}
    </span>
  )
}
