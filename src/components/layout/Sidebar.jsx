import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useFilters } from '../../context/FilterContext'
import { useApi } from '../../hooks/useApi'
import {
  LayoutDashboard, ShoppingCart, Package,
  Users, MapPin, Activity, ChevronRight, Menu, X,
} from 'lucide-react'

const NAV = [
  { to: '/',             icon: LayoutDashboard, label: 'Overview' },
  { to: '/orders',       icon: ShoppingCart,    label: 'Orders' },
  { to: '/products',     icon: Package,         label: 'Products' },
  { to: '/users',        icon: Users,           label: 'Users' },
  { to: '/destinations', icon: MapPin,          label: 'Destinations' },
]

function NavItems({ onNav }) {
  return (
    <ul className="space-y-0.5">
      {NAV.map(({ to, icon: Icon, label }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === '/'}
            onClick={onNav}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
               transition-all duration-150 border
               ${isActive
                 ? 'bg-brand-600/15 text-brand-400 border-brand-600/20'
                 : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 border-transparent'
               }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40 transition-opacity" />
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

// ── Desktop sidebar (always visible on lg+) ────────────────────────────────
function DesktopSidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 shrink-0 h-full bg-white border-r border-surface-border">
      <SidebarContent />
    </aside>
  )
}

// ── Mobile drawer ─────────────────────────────────────────────────────────
function MobileSidebar({ open, onClose }) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      {/* Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-white border-r border-surface-border
                    transform transition-transform duration-250 ease-in-out lg:hidden
                    ${open ? 'translate-x-0' : '-translate-x-full'}`}
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-surface-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center shrink-0">
              <Activity className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-slate-950 font-semibold text-sm tracking-tight">Analytics Hub</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-surface-hover transition-colors"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Main Menu</p>
          <NavItems onNav={onClose} />
        </nav>
        <SidebarFooter />
      </aside>
    </>
  )
}

function SidebarContent() {
  const { filterParams } = useFilters()
  const { data: kpis } = useApi('/api/dashboard/kpis', filterParams())

  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-surface-border shrink-0">
        <div className="w-10 h-10 rounded-2xl bg-brand-600 flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">Analytics Hub</p>
          <p className="text-xs text-slate-500">Business intelligence</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-5 overflow-y-auto">
        <p className="px-2 mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Navigation</p>
        <NavItems />
      </nav>

      <div className="px-4 py-5 border-t border-surface-border bg-slate-50">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500 mb-3">Quick stats</p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-surface-border bg-white p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Orders</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{kpis?.orders?.current?.toLocaleString() ?? '—'}</p>
          </div>
          <div className="rounded-2xl border border-surface-border bg-white p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Revenue</p>
            <p className="mt-2 text-lg font-semibold text-emerald-600">{kpis?.revenue?.current != null ? `$${kpis.revenue.current.toLocaleString()}` : '—'}</p>
          </div>
          <div className="rounded-2xl border border-surface-border bg-white p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Destinations</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{kpis?.activeDestinations?.toLocaleString() ?? '—'}</p>
          </div>
          <div className="rounded-2xl border border-surface-border bg-white p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Products</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{kpis?.totalProducts?.toLocaleString() ?? '—'}</p>
          </div>
        </div>
      </div>
    </>
  )
}

function SidebarFooter() {
  return (
    <div className="px-4 py-4 border-t border-surface-border bg-slate-50 shrink-0">
      <p className="text-[10px] text-slate-500">Live analytics · updated continuously</p>
    </div>
  )
}

// ── Exported sidebar wrapper (handles mobile toggle state) ─────────────────
export default function Sidebar() {
  return <DesktopSidebar />
}

// Exported separately so Topbar can trigger the mobile drawer
export function MobileMenuButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-surface-hover transition-colors"
      aria-label="Open menu"
    >
      <Menu className="w-5 h-5" />
    </button>
  )
}

export { MobileSidebar }
