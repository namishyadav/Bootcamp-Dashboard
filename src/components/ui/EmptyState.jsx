import { Inbox } from 'lucide-react'

export default function EmptyState({ message = 'No data available', actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3 text-center bg-slate-50 rounded-3xl border border-surface-border">
      <Inbox className="w-10 h-10 text-brand-500/70" />
      <p className="text-sm max-w-md">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center rounded-lg border border-surface-border bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-500/30 hover:text-slate-950"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
