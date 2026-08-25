import { AlertCircle } from 'lucide-react'

export default function ErrorBanner({ title = 'Network Error', message, onRetry }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-600 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-semibold text-rose-700">{title}</p>
          <p className="mt-1 text-rose-600">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-medium text-rose-700 transition-colors hover:border-rose-400 hover:bg-rose-50"
        >
          Retry
        </button>
      )}
    </div>
  )
}
