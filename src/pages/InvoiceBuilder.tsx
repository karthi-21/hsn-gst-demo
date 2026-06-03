import { useState } from 'react'
import {
  generateGSTR1Summary, groupItemsByTaxRate,
  exportToCSV, exportToJSON, getHsnByExactCodeWithRate,
  type InvoiceLineItem
} from 'hsn-code-package'
import { Plus, Trash2, Download, FileJson } from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'
import { computeInvoiceTotals } from '../lib/invoice'

interface LineItem extends InvoiceLineItem {
  id: number
  description: string
  hsnCode: string
  quantity: number
  unitPrice: number
}

let _id = 1

const DEFAULT_ITEMS: LineItem[] = [
  { id: _id++, description: 'Cotton Fabric',     hsnCode: '52010011', quantity: 10,  unitPrice: 500,   taxableValue: 5000,  gstRate: 5,  cessRate: 0 },
  { id: _id++, description: 'Plastic Container', hsnCode: '39239000', quantity: 50,  unitPrice: 80,    taxableValue: 4000,  gstRate: 18, cessRate: 0 },
  { id: _id++, description: 'Printed Books',     hsnCode: '49011010', quantity: 100, unitPrice: 150,   taxableValue: 15000, gstRate: 0,  cessRate: 0 },
]

export default function InvoiceBuilder() {
  const [items, setItems] = useState<LineItem[]>(DEFAULT_ITEMS)
  const [isInterState, setIsInterState] = useState(false)
  const [activeTab, setActiveTab] = useState<'invoice'|'gstr1'|'export'>('invoice')
  const [hsnLookup, setHsnLookup] = useState('')

  const addLine = () => {
    setItems(prev => [...prev, {
      id: _id++, description: 'New Item', hsnCode: '', quantity: 1,
      unitPrice: 1000, taxableValue: 1000, gstRate: 18, cessRate: 0
    }])
  }

  const removeLine = (id: number) => setItems(prev => prev.filter(i => i.id !== id))

  const updateLine = (id: number, field: string, value: string | number) => {
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item
      const updated = { ...item, [field]: value }
      updated.taxableValue = updated.quantity * updated.unitPrice
      // If HSN code typed, try to auto-fill rate
      if (field === 'hsnCode') {
        const withRate = getHsnByExactCodeWithRate(String(value))
        if (withRate?.igstRate !== undefined) updated.gstRate = withRate.igstRate
      }
      return updated
    }))
  }

  const totals = computeInvoiceTotals(items, isInterState)
  const gstr1 = generateGSTR1Summary(items.map(i => ({ ...i, isInterState })))
  const grouped = groupItemsByTaxRate(items)

  const csvData = exportToCSV(items.map(i => ({
    HSN: i.hsnCode, Description: i.description, Qty: i.quantity,
    UnitPrice: i.unitPrice, TaxableValue: i.taxableValue,
    GSTRate: `${i.gstRate}%`, CessRate: `${i.cessRate ?? 0}%`
  })))

  const downloadFile = (content: string, name: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = name; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Invoice Builder</h1>
          <p className="text-sm text-gray-400">Multi-line invoice with live totals, GSTR-1 summary, and export.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Supply type:</span>
          <button onClick={() => setIsInterState(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!isInterState ? 'bg-emerald-600 text-white' : 'btn-secondary'}`}>
            Intra-state
          </button>
          <button onClick={() => setIsInterState(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isInterState ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
            Inter-state
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-800 pb-1">
        {(['invoice', 'gstr1', 'export'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-3 py-1.5 rounded-t-lg text-sm capitalize transition-colors ${
              activeTab === t ? 'bg-amber-600/20 text-amber-400 border-b-2 border-amber-500' : 'text-gray-400 hover:text-gray-200'
            }`}>
            {t === 'gstr1' ? 'GSTR-1 Summary' : t === 'export' ? 'CSV / JSON Export' : 'Invoice'}
          </button>
        ))}
      </div>

      {/* Invoice Tab */}
      {activeTab === 'invoice' && (
        <div className="space-y-4">
          <CodeSnippet code={`// total each line with the package, then sum\nitems.map(i => calculateGSTBreakdown(i.taxableValue, i.gstRate, {\n  isInterState: ${isInterState}, cessRate: i.cessRate\n}))\n// isInterState: ${isInterState} → ${isInterState ? 'IGST' : 'CGST + SGST'}`} />

          {/* Line items */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-900/80 border-b border-gray-800">
                  <tr>
                    {['Description','HSN','Qty','Unit Price','Taxable Value','GST %','Cess %',''].map(h => (
                      <th key={h} className="text-left px-3 py-2 text-xs font-medium text-gray-400 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {items.map(item => (
                    <tr key={item.id} className="hover:bg-gray-800/20">
                      <td className="px-2 py-1.5">
                        <input className="input text-xs py-1" value={item.description}
                          onChange={e => updateLine(item.id, 'description', e.target.value)} />
                      </td>
                      <td className="px-2 py-1.5">
                        <input className="input text-xs py-1 font-mono w-28"
                          value={item.hsnCode} placeholder="HSN code"
                          onChange={e => updateLine(item.id, 'hsnCode', e.target.value)} />
                      </td>
                      <td className="px-2 py-1.5">
                        <input type="number" min={0} className="input text-xs py-1 w-16"
                          value={item.quantity} onChange={e => updateLine(item.id, 'quantity', +e.target.value)} />
                      </td>
                      <td className="px-2 py-1.5">
                        <input type="number" min={0} className="input text-xs py-1 w-24"
                          value={item.unitPrice} onChange={e => updateLine(item.id, 'unitPrice', +e.target.value)} />
                      </td>
                      <td className="px-3 py-1.5 font-mono text-xs text-gray-300 whitespace-nowrap">
                        ₹{item.taxableValue.toLocaleString()}
                      </td>
                      <td className="px-2 py-1.5">
                        <select className="input text-xs py-1 w-20"
                          value={item.gstRate} onChange={e => updateLine(item.id, 'gstRate', +e.target.value)}>
                          {[0,3,5,12,18,28].map(r => <option key={r} value={r}>{r}%</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input type="number" min={0} className="input text-xs py-1 w-16"
                          value={item.cessRate ?? 0} onChange={e => updateLine(item.id, 'cessRate', +e.target.value)} />
                      </td>
                      <td className="px-2 py-1.5">
                        <button onClick={() => removeLine(item.id)}
                          className="text-gray-600 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-3 py-2 border-t border-gray-800">
              <button onClick={addLine} className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-200 transition-colors">
                <Plus size={14} /> Add line item
              </button>
            </div>
          </div>

          {/* HSN lookup helper */}
          <div className="card p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">HSN Code Quick Lookup</label>
              <input className="input font-mono" value={hsnLookup} onChange={e => setHsnLookup(e.target.value)} placeholder="Type HSN code…" />
            </div>
            {(() => {
              const r = hsnLookup ? getHsnByExactCodeWithRate(hsnLookup) : undefined
              return r ? (
                <div className="space-y-1.5">
                  <div className="text-xs text-gray-300 leading-relaxed">{r.description}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {r.igstRate !== undefined && <span className="badge-amber">IGST {r.igstRate}%</span>}
                    {r.cgstRate !== undefined && <span className="badge-blue">CGST {r.cgstRate}%</span>}
                    {r.sgstRate !== undefined && <span className="badge-blue">SGST {r.sgstRate}%</span>}
                    {r.effectiveFrom && <span className="badge-purple text-[10px]">w.e.f. {r.effectiveFrom}</span>}
                  </div>
                </div>
              ) : hsnLookup ? <div className="text-xs text-red-400 self-center">Code not found</div> : null
            })()}
          </div>

          {/* Totals */}
          <div className="card p-5 grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="text-xs text-gray-500 mb-3 font-medium">Invoice Totals</div>
              {[
                ['Total Taxable Value', `₹${totals.totalTaxableValue.toLocaleString()}`],
                ...(isInterState
                  ? [['IGST', `₹${totals.totalIGST.toLocaleString()}`]]
                  : [
                      ['CGST', `₹${totals.totalCGST.toLocaleString()}`],
                      ['SGST', `₹${totals.totalSGST.toLocaleString()}`],
                    ]
                ),
                ['Cess', `₹${totals.totalCess.toLocaleString()}`],
                ['Total Tax', `₹${totals.totalTax.toLocaleString()}`],
                ['Round Off', totals.roundOff >= 0 ? `+₹${totals.roundOff}` : `-₹${Math.abs(totals.roundOff)}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-gray-400">{k}</span>
                  <span className="font-mono text-gray-200">{v}</span>
                </div>
              ))}
              <div className="border-t border-gray-700 pt-2 flex justify-between">
                <span className="font-semibold text-white">Grand Total</span>
                <span className="font-mono font-bold text-emerald-400 text-lg">
                  ₹{totals.grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500 mb-3 font-medium">Grouped by Tax Rate</div>
              {Object.entries(grouped).sort((a,b) => +a[0] - +b[0]).map(([rate, rateItems]) => (
                <div key={rate} className="flex justify-between text-sm py-1.5 border-b border-gray-800 last:border-0">
                  <span className="text-gray-400">{rate}% slab ({rateItems.length} items)</span>
                  <span className="font-mono text-gray-200">
                    ₹{rateItems.reduce((s, i) => s + (i as LineItem).taxableValue, 0).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GSTR-1 Tab */}
      {activeTab === 'gstr1' && (
        <div className="space-y-4">
          <CodeSnippet code={`generateGSTR1Summary(items)\n// Rate-wise summary for GSTR-1 filing`} />
          <div className="overflow-x-auto rounded-lg border border-gray-800">
            <table className="w-full text-sm">
              <thead className="bg-gray-900 border-b border-gray-800">
                <tr>
                  {['Tax Rate','Count','Taxable Value', isInterState ? 'IGST' : 'CGST', isInterState ? '–' : 'SGST','Cess','Total Tax'].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-medium text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {(gstr1 as Array<Record<string, number>>).map((row, i) => (
                  <tr key={i} className="hover:bg-gray-800/30">
                    <td className="px-3 py-2.5"><span className="badge-amber">{row.taxRate}%</span></td>
                    <td className="px-3 py-2.5 text-gray-300 font-mono text-xs">{row.count}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-gray-200">₹{row.taxableValue.toLocaleString()}</td>
                    {isInterState
                      ? <><td className="px-3 py-2.5 font-mono text-xs text-blue-300">₹{row.igst.toLocaleString()}</td><td className="px-3 py-2.5 text-gray-600">–</td></>
                      : <><td className="px-3 py-2.5 font-mono text-xs text-emerald-300">₹{row.cgst.toLocaleString()}</td><td className="px-3 py-2.5 font-mono text-xs text-emerald-300">₹{row.sgst.toLocaleString()}</td></>
                    }
                    <td className="px-3 py-2.5 font-mono text-xs text-gray-300">₹{row.cess.toLocaleString()}</td>
                    <td className="px-3 py-2.5 font-mono text-xs font-medium text-amber-300">₹{row.totalTax.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-2">JSON Output</div>
            <pre className="text-xs text-emerald-300 font-mono overflow-x-auto">
              {JSON.stringify(gstr1, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-200">CSV Export</h3>
                <button
                  onClick={() => downloadFile(csvData, 'invoice.csv', 'text/csv')}
                  className="btn-secondary flex items-center gap-1.5 text-xs"
                >
                  <Download size={12} /> Download
                </button>
              </div>
              <CodeSnippet code={`exportToCSV(items, { delimiter: ',' })`} />
              <pre className="text-[10px] font-mono text-gray-400 bg-gray-950 rounded-lg p-3 overflow-x-auto max-h-48">
                {csvData}
              </pre>
            </div>

            <div className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-200">JSON Export</h3>
                <button
                  onClick={() => downloadFile(exportToJSON(items), 'invoice.json', 'application/json')}
                  className="btn-secondary flex items-center gap-1.5 text-xs"
                >
                  <FileJson size={12} /> Download
                </button>
              </div>
              <CodeSnippet code={`exportToJSON(items, { pretty: true })`} />
              <pre className="text-[10px] font-mono text-emerald-300 bg-gray-950 rounded-lg p-3 overflow-x-auto max-h-48">
                {exportToJSON(items)}
              </pre>
            </div>
          </div>

          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-2">Custom delimiter example</div>
            <CodeSnippet code={`// Tab-separated (for Excel)\nexportToCSV(items, { delimiter: '\\t' })\n\n// Specific columns only\nexportToCSV(items, {\n  headers: ['HSN', 'Description', 'TaxableValue', 'GSTRate']\n})`} />
          </div>
        </div>
      )}
    </div>
  )
}
