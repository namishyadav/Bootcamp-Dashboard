import { Info } from 'lucide-react'

export default function InfoBanner({ title, message }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-brand-100/80 bg-brand-50/70 p-4 text-sm text-slate-700">
      <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600">
        <Info className="w-4 h-4" />
      </div>
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="mt-1 text-sm text-slate-600">{message}</p>
      </div>
    </div>
  )
}
