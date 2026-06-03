import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getStats, searchHsn, calculateGSTBreakdown, validateGSTIN,
  type HsnStats, type HsnCode
} from 'hsn-code-package'
import {
  Search, Calculator, FileText, ShieldCheck, Layers,
  Download, ArrowRight, Zap, Database, CheckCircle2, Store, Sparkles
} from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'

const features = [
  {
    to: '/hsn',
    icon: Search,
    color: 'blue',
    title: 'HSN Explorer',
    desc: 'Search 12,604 codes by text or code. Browse chapters, multi-keyword AND search, pagination.',
    fns: ['searchHsn', 'getHsnByExactCode', 'getHsnChapter', 'bulkValidateHsnCodes'],
  },
  {
    to: '/gst-calculator',
    icon: Calculator,
    color: 'emerald',
    title: 'GST Calculator',
    desc: 'Forward & reverse tax, CGST/SGST/IGST splits, state-based tax type, group by rate.',
    fns: ['calculateTax', 'calculateGSTBreakdown', 'reverseCalculateTax', 'getApplicableTaxType'],
  },
  {
    to: '/invoice',
    icon: FileText,
    color: 'amber',
    title: 'Invoice Builder',
    desc: 'Multi-line invoice with live totals, round-off, GSTR-1 summary, and CSV/JSON export.',
    fns: ['calculateInvoiceTotals', 'generateGSTR1Summary', 'groupItemsByTaxRate'],
  },
  {
    to: '/gstin',
    icon: ShieldCheck,
    color: 'purple',
    title: 'GSTIN & PAN',
    desc: 'MOD-36 checksum, state decode, PAN format check, component breakdown.',
    fns: ['validateGSTIN', 'getGSTINComponents', 'formatGSTIN', 'isValidPAN'],
  },
  {
    to: '/sac',
    icon: Layers,
    color: 'pink',
    title: 'SAC Codes',
    desc: '496 service accounting codes with search, unified HSN/SAC lookup.',
    fns: ['searchSac', 'getSacByCode', 'getCodeDetails'],
  },
  {
    to: '/bulk-export',
    icon: Download,
    color: 'orange',
    title: 'Bulk & Export',
    desc: 'Validate hundreds of codes at once. Export to CSV or JSON. GSTR-1 rate-wise summary.',
    fns: ['bulkValidateHsnCodes', 'exportToCSV', 'exportToJSON', 'generateGSTR1Summary'],
  },
]

const colorMap: Record<string, string> = {
  blue:   'from-blue-600/20 to-blue-600/5 border-blue-800/50 text-blue-400',
  emerald:'from-emerald-600/20 to-emerald-600/5 border-emerald-800/50 text-emerald-400',
  amber:  'from-amber-600/20 to-amber-600/5 border-amber-800/50 text-amber-400',
  purple: 'from-purple-600/20 to-purple-600/5 border-purple-800/50 text-purple-400',
  pink:   'from-pink-600/20 to-pink-600/5 border-pink-800/50 text-pink-400',
  orange: 'from-orange-600/20 to-orange-600/5 border-orange-800/50 text-orange-400',
}

const iconColorMap: Record<string, string> = {
  blue:   'bg-blue-600/20 text-blue-400',
  emerald:'bg-emerald-600/20 text-emerald-400',
  amber:  'bg-amber-600/20 text-amber-400',
  purple: 'bg-purple-600/20 text-purple-400',
  pink:   'bg-pink-600/20 text-pink-400',
  orange: 'bg-orange-600/20 text-orange-400',
}

export default function Home() {
  const [stats, setStats] = useState<HsnStats | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<HsnCode[]>([])

  useEffect(() => {
    setStats(getStats())
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return }
    setResults(searchHsn(query, { limit: 5 }))
  }, [query])

  const liveDemo = `import {
  getHsnByExactCodeWithRate,
  calculateGSTBreakdown,
  validateGSTIN,
} from 'hsn-code-package'

// Lookup code + rate in one call
const item = getHsnByExactCodeWithRate('52010011')
// → { code: '52010011', description: 'COTTON ...', igstRate: 5, cgstRate: 2.5, ... }

// Calculate GST breakdown (intra-state)
const tax = calculateGSTBreakdown(10000, item.igstRate, { isInterState: false })
// → { cgst: 250, sgst: 250, igst: 0, totalTax: 500, grandTotal: 10500 }

// Validate GSTIN
const v = validateGSTIN('27AAPFU0939F1ZV')
// → { isValid: true, stateName: 'Maharashtra', panNumber: 'AAPFU0939F' }`

  // Quick live demo values
  const taxDemo = calculateGSTBreakdown(10000, 18, { isInterState: false })
  const gstinDemo = validateGSTIN('27AAPFU0939F1ZV')

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-10">
      {/* Hero */}
      <div className="pt-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="badge-blue">v{stats?.version}</span>
          <span className="badge-green">zero dependencies</span>
          <span className="badge-purple">TypeScript</span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-3 leading-tight">
          hsn-code-package
        </h1>
        <p className="text-gray-400 text-base max-w-2xl leading-relaxed">
          Zero-dependency HSN/SAC code lookup and GST toolkit for India.
          All demos on this site run live in your browser using the package directly.
        </p>

        {/* Stats row */}
        {stats && (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'HSN Codes',   value: stats.totalCodes.toLocaleString(), icon: Database },
              { label: 'Chapters',    value: stats.chapterCount,                 icon: Layers },
              { label: 'Runtime Deps',value: '0',                                icon: Zap },
              { label: 'Node ≥',      value: '14',                               icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="stat-box">
                <Icon size={14} className="text-gray-500" />
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Highlight: Shop & Billing demo */}
      <Link
        to="/shop"
        className="block card p-6 bg-gradient-to-br from-amber-600/15 via-gray-900 to-blue-600/10 border-amber-700/40 hover:border-amber-600/60 transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 text-[120px] leading-none opacity-10 -mt-6 -mr-2 select-none">🧾</div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <span className="badge-amber"><Sparkles size={10} /> Featured Demo</span>
            <span className="badge-blue">3 shops · 41 products</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Store size={22} className="text-amber-400" />
            Interactive Shop & Billing
          </h2>
          <p className="text-sm text-gray-300 max-w-2xl leading-relaxed mb-4">
            A working point-of-sale across a <span className="text-rose-300">clothing</span>, <span className="text-blue-300">electronics</span> and <span className="text-emerald-300">pharmacy</span> shop.
            Add products to the cart and watch GST <span className="text-white font-medium">auto-detect from each HSN code</span> — CGST/SGST/IGST,
            cess, round-off and a live GSTR-1 summary, all computed by the package.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {['getHsnByExactCodeWithRate', 'calculateInvoiceTotals', 'getApplicableTaxType', 'generateGSTR1Summary'].map(f => (
              <span key={f} className="font-mono text-[10px] bg-black/40 border border-white/10 px-1.5 py-0.5 rounded text-gray-400">{f}</span>
            ))}
            <span className="ml-auto flex items-center gap-1 text-sm text-amber-300 font-medium group-hover:gap-2 transition-all">
              Open demo <ArrowRight size={15} />
            </span>
          </div>
        </div>
      </Link>

      {/* Live search */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-title">Live Search</h2>
          <span className="text-xs text-gray-500 font-mono">searchHsn(query, {'{ limit: 5 }'})</span>
        </div>
        <input
          className="input"
          placeholder='Try "cotton", "gold", "cement", "leather"…'
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {results.length > 0 && (
          <div className="mt-3 divide-y divide-gray-800 rounded-lg border border-gray-800 overflow-hidden">
            {results.map(r => (
              <div key={r.code} className="flex items-start gap-3 px-3 py-2 hover:bg-gray-800/40">
                <span className="font-mono text-blue-400 text-xs pt-0.5 w-24 flex-shrink-0">{r.code}</span>
                <span className="text-gray-300 text-xs">{r.description}</span>
              </div>
            ))}
          </div>
        )}
        {query.length >= 2 && results.length === 0 && (
          <div className="mt-3 text-center py-4 text-gray-500 text-sm">No results for "{query}"</div>
        )}
      </div>

      {/* Quick code demo */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-3">
          <h2 className="section-title">Quick Start</h2>
          <CodeSnippet code={liveDemo} />
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="section-title">Live Results</h2>

          <div>
            <div className="text-xs text-gray-500 mb-2 font-mono">calculateGSTBreakdown(10000, 18, {'{ isInterState: false }'})</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['Taxable', `₹${taxDemo.taxableAmount.toLocaleString()}`],
                ['CGST 9%', `₹${taxDemo.cgst}`],
                ['SGST 9%', `₹${taxDemo.sgst}`],
                ['IGST 0%', `₹${taxDemo.igst}`],
                ['Total Tax', `₹${taxDemo.totalTax}`],
                ['Grand Total', `₹${taxDemo.grandTotal.toLocaleString()}`],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-800/50 rounded-lg px-3 py-2 flex items-center justify-between">
                  <span className="text-xs text-gray-400">{k}</span>
                  <span className="text-xs font-mono font-medium text-gray-200">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-800 pt-4">
            <div className="text-xs text-gray-500 mb-2 font-mono">validateGSTIN('27AAPFU0939F1ZV')</div>
            <div className="flex flex-wrap gap-2">
              <span className={gstinDemo.isValid ? 'badge-green' : 'badge-red'}>
                {gstinDemo.isValid ? '✓ Valid' : '✗ Invalid'}
              </span>
              {gstinDemo.stateName && <span className="badge-blue">{gstinDemo.stateName}</span>}
              {gstinDemo.panNumber && <span className="badge-purple">{gstinDemo.panNumber}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Feature cards */}
      <div>
        <h2 className="section-title mb-4">All Demos</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ to, icon: Icon, color, title, desc, fns }) => (
            <Link
              key={to}
              to={to}
              className={`card p-5 bg-gradient-to-br border ${colorMap[color]} hover:opacity-80 transition-all group`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${iconColorMap[color]}`}>
                <Icon size={17} />
              </div>
              <h3 className="font-semibold text-white mb-1 text-sm">{title}</h3>
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">{desc}</p>
              <div className="flex flex-wrap gap-1">
                {fns.map(f => (
                  <span key={f} className="font-mono text-[10px] bg-black/30 border border-white/10 px-1.5 py-0.5 rounded text-gray-400">
                    {f}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1 text-xs mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                Open demo <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Install */}
      <div className="card p-5">
        <h2 className="section-title mb-3">Installation</h2>
        <CodeSnippet code={`npm install hsn-code-package

// CommonJS
const hsn = require('hsn-code-package')

// ESM / TypeScript
import { getHsnByExactCode, calculateGSTBreakdown } from 'hsn-code-package'`} />
      </div>
    </div>
  )
}
