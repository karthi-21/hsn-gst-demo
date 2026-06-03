import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  Package, Search, Calculator, FileText, ShieldCheck,
  Layers, Download, Menu, X, ExternalLink, ChevronRight, Store
} from 'lucide-react'

const nav = [
  { to: '/',              icon: Package,     label: 'Overview'        },
  { to: '/shop',          icon: Store,       label: 'Shop & Billing', highlight: true },
  { to: '/hsn',           icon: Search,      label: 'HSN Explorer'    },
  { to: '/gst-calculator',icon: Calculator,  label: 'GST Calculator'  },
  { to: '/invoice',       icon: FileText,    label: 'Invoice Builder' },
  { to: '/gstin',         icon: ShieldCheck, label: 'GSTIN & PAN'     },
  { to: '/sac',           icon: Layers,      label: 'SAC Codes'       },
  { to: '/bulk-export',   icon: Download,    label: 'Bulk & Export'   },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const current = nav.find(n => n.to === location.pathname)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-60 bg-gray-900 border-r border-gray-800 flex flex-col
        transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-800">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Package size={16} className="text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">hsn-code-package</div>
            <div className="text-xs text-gray-500">v2.3.0 · Interactive Docs</div>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden ml-auto text-gray-500 hover:text-gray-300">
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {nav.map(({ to, icon: Icon, label, highlight }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 font-medium'
                    : highlight
                      ? 'text-amber-300/90 hover:text-amber-200 hover:bg-gray-800'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`
              }
            >
              <Icon size={15} />
              {label}
              {highlight && <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium">demo</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-gray-800 space-y-2">
          <a
            href="https://www.npmjs.com/package/hsn-code-package"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            <ExternalLink size={12} />
            npm package
          </a>
          <div className="code-block text-gray-400 text-[11px]">
            npm i hsn-code-package
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-800 bg-gray-950 flex-shrink-0">
          <button onClick={() => setOpen(true)} className="lg:hidden text-gray-400 hover:text-gray-200">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>hsn-code-package</span>
            {current && current.to !== '/' && (
              <>
                <ChevronRight size={14} />
                <span className="text-gray-300 font-medium">{current.label}</span>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="badge-blue">zero deps</span>
            <span className="badge-green">12,604 codes</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
