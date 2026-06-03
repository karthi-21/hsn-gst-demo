import { useState, useMemo } from 'react'
import {
  getHsnByExactCodeWithRate, calculateGSTBreakdown,
  getApplicableTaxType, generateGSTR1Summary,
} from 'hsn-code-package'
import { computeInvoiceTotals } from '../lib/invoice'
import {
  Shirt, Cpu, Pill, Plus, Minus, Trash2, ShoppingCart,
  Sparkles, Receipt, ArrowRight, Zap, X, Code2,
} from 'lucide-react'
import { SHOPS, STATE_OPTIONS, type Product, type Shop } from '../data/catalog'

const inr = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })

const ICONS: Record<string, typeof Shirt> = { shirt: Shirt, cpu: Cpu, pill: Pill }

// Static Tailwind class maps (Tailwind can't see dynamic class strings).
const ACCENT: Record<string, {
  text: string; bg: string; border: string; ring: string; grad: string; solid: string; soft: string
}> = {
  rose: {
    text: 'text-rose-400', bg: 'bg-rose-600', border: 'border-rose-700/50',
    ring: 'ring-rose-500', grad: 'from-rose-600/20 to-rose-900/5', solid: 'bg-rose-600 hover:bg-rose-500',
    soft: 'bg-rose-600/10 text-rose-300 border-rose-800',
  },
  blue: {
    text: 'text-blue-400', bg: 'bg-blue-600', border: 'border-blue-700/50',
    ring: 'ring-blue-500', grad: 'from-blue-600/20 to-blue-900/5', solid: 'bg-blue-600 hover:bg-blue-500',
    soft: 'bg-blue-600/10 text-blue-300 border-blue-800',
  },
  emerald: {
    text: 'text-emerald-400', bg: 'bg-emerald-600', border: 'border-emerald-700/50',
    ring: 'ring-emerald-500', grad: 'from-emerald-600/20 to-emerald-900/5', solid: 'bg-emerald-600 hover:bg-emerald-500',
    soft: 'bg-emerald-600/10 text-emerald-300 border-emerald-800',
  },
}

// Rate slab → badge colour
const rateBadge = (rate: number) => {
  if (rate === 0)  return 'bg-gray-700/60 text-gray-300 border-gray-600'
  if (rate <= 5)   return 'bg-emerald-900/60 text-emerald-300 border-emerald-800'
  if (rate <= 12)  return 'bg-blue-900/60 text-blue-300 border-blue-800'
  if (rate <= 18)  return 'bg-amber-900/60 text-amber-300 border-amber-800'
  return 'bg-red-900/60 text-red-300 border-red-800'
}

interface CartLine {
  product: Product
  qty: number
  gstRate: number
  cessRate: number
  description: string
}

export default function ShopPOS() {
  const [shopId, setShopId] = useState(SHOPS[0].id)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [supplierState, setSupplierState] = useState('27') // Maharashtra
  const [posState, setPosState] = useState('27')
  const [showTrace, setShowTrace] = useState(false)
  const [lastAdded, setLastAdded] = useState<Product | null>(null)

  const shop = SHOPS.find(s => s.id === shopId)!
  const accent = ACCENT[shop.accent]

  // Tax type comes straight from the package.
  const taxType = getApplicableTaxType(supplierState, posState)
  const isInterState = taxType === 'IGST'

  // Resolve a product's GST rate LIVE from the package (auto-detection).
  const rateFor = (hsnCode: string) => {
    const r = getHsnByExactCodeWithRate(hsnCode)
    return {
      gstRate: r?.igstRate ?? 0,
      cessRate: r?.cessRate ?? 0,
      description: r?.description ?? 'Unknown',
    }
  }

  // Build cart lines (across all shops, so switching shops keeps the cart).
  const cartLines: CartLine[] = useMemo(() => {
    const allProducts = SHOPS.flatMap(s => s.products)
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = allProducts.find(p => p.id === id)!
        const { gstRate, cessRate, description } = rateFor(product.hsnCode)
        return { product, qty, gstRate, cessRate, description }
      })
  }, [cart])

  // Invoice totals — composes the package's calculateGSTBreakdown + applyRoundOffRules.
  const totals = useMemo(() =>
    computeInvoiceTotals(
      cartLines.map(l => ({
        taxableValue: l.product.price * l.qty,
        gstRate: l.gstRate,
        cessRate: l.cessRate,
      })),
      isInterState,
    ),
    [cartLines, isInterState],
  )

  const gstr1 = useMemo(() =>
    generateGSTR1Summary(cartLines.map(l => ({
      taxableValue: l.product.price * l.qty,
      gstRate: l.gstRate,
      cessRate: l.cessRate,
      isInterState,
    }))) as Array<Record<string, number>>,
    [cartLines, isInterState],
  )

  const add = (p: Product) => {
    setCart(c => ({ ...c, [p.id]: (c[p.id] ?? 0) + 1 }))
    setLastAdded(p)
  }
  const setQty = (id: string, qty: number) =>
    setCart(c => ({ ...c, [id]: Math.max(0, qty) }))
  const remove = (id: string) =>
    setCart(c => { const n = { ...c }; delete n[id]; return n })
  const clear = () => setCart({})

  const sampleOrder = () => {
    const picks = shop.products.slice(0, 5)
    const next: Record<string, number> = { ...cart }
    picks.forEach((p, i) => { next[p.id] = (i % 3) + 1 })
    setCart(next)
    setLastAdded(picks[0])
  }

  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-xl font-bold text-white">Interactive Billing Demo</h1>
          <span className="badge-amber"><Sparkles size={10} /> highlight</span>
        </div>
        <p className="text-sm text-gray-400">
          Pick products from any shop. The GST rate is <span className="text-gray-200 font-medium">auto-detected from each HSN code</span> by
          the package — then the whole bill (CGST/SGST/IGST, cess, round-off) is computed live. No rates are hard-coded.
        </p>
      </div>

      {/* Shop switcher */}
      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        {SHOPS.map(s => {
          const a = ACCENT[s.accent]
          const Icon = ICONS[s.icon]
          const active = s.id === shopId
          return (
            <button
              key={s.id}
              onClick={() => setShopId(s.id)}
              className={`text-left card p-4 bg-gradient-to-br transition-all ${
                active ? `${a.grad} ${a.border} border ring-1 ${a.ring}` : 'hover:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${active ? a.bg : 'bg-gray-800'}`}>
                  <Icon size={18} className="text-white" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-white text-sm truncate">{s.name}</div>
                  <div className="text-xs text-gray-400 truncate">{s.tagline}</div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* ── Product grid ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title flex items-center gap-2">
              {shop.name}
              <span className="text-xs text-gray-500 font-normal">{shop.products.length} products</span>
            </h2>
            <button onClick={sampleOrder} className="btn-secondary text-xs flex items-center gap-1.5">
              <Zap size={12} /> Quick sample order
            </button>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {shop.products.map(p => {
              const { gstRate, cessRate } = rateFor(p.hsnCode)
              const qty = cart[p.id] ?? 0
              return (
                <div
                  key={p.id}
                  className={`card p-3 flex flex-col gap-2 transition-all ${qty > 0 ? accent.border + ' border' : 'hover:border-gray-700'}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-3xl leading-none">{p.emoji}</span>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${rateBadge(gstRate)}`}>
                        GST {gstRate}%
                      </span>
                      {cessRate > 0 && (
                        <span className="badge-red text-[9px]">+{cessRate}% cess</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-100 leading-tight">{p.name}</div>
                    <div className="font-mono text-[10px] text-gray-500 mt-0.5">HSN {p.hsnCode}</div>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-1">
                    <span className="font-semibold text-white">{inr(p.price)}<span className="text-xs text-gray-500">/{p.unit}</span></span>
                    {qty === 0 ? (
                      <button
                        onClick={() => add(p)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-white ${accent.solid} transition-colors`}
                      >
                        <Plus size={12} /> Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setQty(p.id, qty - 1)} className="w-6 h-6 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-300">
                          <Minus size={12} />
                        </button>
                        <span className="w-5 text-center text-sm font-medium text-white">{qty}</span>
                        <button onClick={() => setQty(p.id, qty + 1)} className={`w-6 h-6 rounded ${accent.solid} flex items-center justify-center text-white`}>
                          <Plus size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Auto-detection explainer */}
          {lastAdded && (
            <div className="card p-4 mt-4 bg-gradient-to-br from-gray-900 to-gray-900/50">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={14} className="text-amber-400" />
                <span className="text-sm font-medium text-gray-200">GST auto-detected for "{lastAdded.name}"</span>
              </div>
              <div className="code-block text-[11px] leading-relaxed">
                <div className="text-gray-500">{'// rate resolved live from the HSN code — nothing hard-coded'}</div>
                <div><span className="text-blue-400">getHsnByExactCodeWithRate</span>(<span className="text-amber-300">'{lastAdded.hsnCode}'</span>)</div>
                {(() => {
                  const r = rateFor(lastAdded.hsnCode)
                  return (
                    <div className="text-emerald-400">{`// → { igstRate: ${r.gstRate}, cgstRate: ${r.gstRate / 2}, sgstRate: ${r.gstRate / 2}, cessRate: ${r.cessRate} }`}</div>
                  )
                })()}
              </div>
            </div>
          )}
        </div>

        {/* ── Cart / Bill ── */}
        <div className="lg:sticky lg:top-4 space-y-4">
          {/* Tax type controls */}
          <div className="card p-4">
            <div className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-1.5">
              <Receipt size={12} /> Place of supply
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Supplier</label>
                <select className="input text-xs py-1.5" value={supplierState} onChange={e => setSupplierState(e.target.value)}>
                  {STATE_OPTIONS.map(s => <option key={s.code} value={s.code}>{s.code} · {s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Customer</label>
                <select className="input text-xs py-1.5" value={posState} onChange={e => setPosState(e.target.value)}>
                  {STATE_OPTIONS.map(s => <option key={s.code} value={s.code}>{s.code} · {s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 text-[11px]">
              <span className="text-gray-500 font-mono">getApplicableTaxType →</span>
              <span className={isInterState ? 'badge-blue' : 'badge-green'}>
                {isInterState ? 'IGST (inter-state)' : 'CGST + SGST (intra-state)'}
              </span>
            </div>
          </div>

          {/* Cart */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <ShoppingCart size={15} className="text-gray-400" />
                <span className="text-sm font-medium text-gray-200">Cart</span>
                {cartCount > 0 && <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${accent.soft} border`}>{cartCount}</span>}
              </div>
              {cartLines.length > 0 && (
                <button onClick={clear} className="text-xs text-gray-500 hover:text-red-400 transition-colors flex items-center gap-1">
                  <Trash2 size={11} /> Clear
                </button>
              )}
            </div>

            {cartLines.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <ShoppingCart size={28} className="mx-auto text-gray-700 mb-2" />
                <p className="text-sm text-gray-500">Cart is empty</p>
                <button onClick={sampleOrder} className="text-xs text-blue-400 hover:text-blue-300 mt-2">Add a sample order →</button>
              </div>
            ) : (
              <div className="divide-y divide-gray-800/60 max-h-72 overflow-y-auto">
                {cartLines.map(l => {
                  const lineTaxable = l.product.price * l.qty
                  const bd = calculateGSTBreakdown(lineTaxable, l.gstRate, { isInterState, cessRate: l.cessRate })
                  return (
                    <div key={l.product.id} className="px-3 py-2.5">
                      <div className="flex items-start gap-2">
                        <span className="text-lg leading-none mt-0.5">{l.product.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-gray-200 truncate">{l.product.name}</span>
                            <button onClick={() => remove(l.product.id)} className="text-gray-600 hover:text-red-400">
                              <X size={12} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center gap-1.5">
                              <button onClick={() => setQty(l.product.id, l.qty - 1)} className="w-5 h-5 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400">
                                <Minus size={10} />
                              </button>
                              <span className="text-xs w-5 text-center text-gray-200">{l.qty}</span>
                              <button onClick={() => setQty(l.product.id, l.qty + 1)} className="w-5 h-5 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400">
                                <Plus size={10} />
                              </button>
                              <span className={`ml-1 inline-flex items-center px-1 py-0 rounded text-[9px] border ${rateBadge(l.gstRate)}`}>{l.gstRate}%</span>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-mono text-gray-200">{inr(lineTaxable)}</div>
                              <div className="text-[10px] text-gray-500">+{inr(bd.totalTax)} tax</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Bill summary */}
          {cartLines.length > 0 && (
            <div className="card p-4 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-200">Tax Invoice</span>
                <button onClick={() => setShowTrace(t => !t)} className="text-[11px] text-gray-500 hover:text-gray-300 flex items-center gap-1">
                  <Code2 size={11} /> {showTrace ? 'hide' : 'show'} package calls
                </button>
              </div>

              {showTrace && (
                <div className="code-block text-[10px] leading-relaxed mb-2">
                  <div className="text-gray-500">{'// each line totalled by the package, then summed'}</div>
                  <div><span className="text-blue-400">calculateGSTBreakdown</span>(value, rate, {'{'} isInterState: <span className="text-purple-400">{String(isInterState)}</span>, cessRate {'}'})</div>
                  <div><span className="text-blue-400">applyRoundOffRules</span>(subtotal)</div>
                </div>
              )}

              <Row label="Taxable Value" value={inr(totals.totalTaxableValue)} />
              {isInterState ? (
                <Row label="IGST" value={inr(totals.totalIGST)} sub />
              ) : (
                <>
                  <Row label="CGST" value={inr(totals.totalCGST)} sub />
                  <Row label="SGST" value={inr(totals.totalSGST)} sub />
                </>
              )}
              {totals.totalCess > 0 && <Row label="Cess" value={inr(totals.totalCess)} sub />}
              <Row label="Total Tax" value={inr(totals.totalTax)} />
              {totals.roundOff !== 0 && (
                <Row label="Round Off" value={(totals.roundOff >= 0 ? '+' : '−') + inr(Math.abs(totals.roundOff))} sub />
              )}
              <div className="border-t border-gray-700 pt-2 flex items-center justify-between">
                <span className="font-semibold text-white">Grand Total</span>
                <span className={`font-mono font-bold text-lg ${accent.text}`}>{inr(totals.grandTotal)}</span>
              </div>

              {/* Rate-wise summary */}
              <div className="border-t border-gray-800 pt-2 mt-1">
                <div className="text-[10px] text-gray-500 mb-1.5 font-mono">generateGSTR1Summary → rate-wise</div>
                <div className="space-y-1">
                  {gstr1.sort((a, b) => a.taxRate - b.taxRate).map(row => (
                    <div key={row.taxRate} className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center px-1 rounded text-[9px] border ${rateBadge(row.taxRate)}`}>{row.taxRate}%</span>
                        <span className="text-gray-500">×{row.count}</span>
                      </span>
                      <span className="font-mono text-gray-400">
                        {inr(row.taxableValue)} <span className="text-gray-600">+</span> {inr(row.totalTax)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, sub }: { label: string; value: string; sub?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-xs ${sub ? 'text-gray-500 pl-2' : 'text-gray-400'}`}>{label}</span>
      <span className={`font-mono text-xs ${sub ? 'text-gray-400' : 'text-gray-200 font-medium'}`}>{value}</span>
    </div>
  )
}
