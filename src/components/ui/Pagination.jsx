import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, limit, total, onPage }) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null

  const canPrev = page > 1
  const canNext = page < totalPages

  const btnBase = 'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium transition-colors duration-150'
  const btnActive = 'bg-brand-600 text-white'
  const btnDefault = 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
  const btnDisabled = 'text-slate-300 cursor-not-allowed'

  // Build page numbers to show
  const pages = []
  const delta = 2
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - delta && i <= page + delta)) {
      pages.push(i)
    }
  }
  // Insert ellipses
  const withEllipsis = []
  let prev = null
  for (const p of pages) {
    if (prev && p - prev > 1) withEllipsis.push('…')
    withEllipsis.push(p)
    prev = p
  }

  return (
    <div className="flex items-center justify-between pt-4 border-t border-surface-border">
      <p className="text-xs text-slate-500">
        Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => canPrev && onPage(page - 1)}
          className={`${btnBase} ${canPrev ? btnDefault : btnDisabled}`}
          disabled={!canPrev}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {withEllipsis.map((p, i) =>
          p === '…'
            ? <span key={`e${i}`} className="px-1 text-slate-600 text-sm select-none">…</span>
            : (
              <button
                key={p}
                onClick={() => onPage(p)}
                className={`${btnBase} ${p === page ? btnActive : btnDefault}`}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </button>
            )
        )}

        <button
          onClick={() => canNext && onPage(page + 1)}
          className={`${btnBase} ${canNext ? btnDefault : btnDisabled}`}
          disabled={!canNext}
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
