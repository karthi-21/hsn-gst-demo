import { useState } from 'react'
import {
  bulkValidateHsnCodes, exportToCSV, exportToJSON,
  generateGSTR1Summary, searchHsn, getHsnByRateSlabs,
  type HsnCode
} from 'hsn-code-package'
import { Download, FileJson, FileText, CheckSquare } from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'

type Tab = 'bulk' | 'csv' | 'json' | 'gstr1'

export default function BulkExport() {
  const [tab, setTab] = useState<Tab>('bulk')

  // Bulk validate
  const [bulkInput, setBulkInput] = useState(
    '52010011\n62011300\n00000000\n39239000\n99999999\n49011010\nBAD_CODE\n01011010'
  )
  const bulkCodes = bulkInput.split('\n').map(s => s.trim()).filter(Boolean)
  const bulkResult = bulkValidateHsnCodes(bulkCodes)

  // CSV export
  const [csvSource, setCsvSource] = useState<'search'|'slab'>('search')
  const [csvQuery, setCsvQuery] = useState('cotton')
  const [csvSlab, setCsvSlab] = useState(5)
  const [csvLimit, setCsvLimit] = useState(50)
  const [csvDelimiter, setCsvDelimiter] = useState(',')
  const csvData: HsnCode[] = csvSource === 'search'
    ? searchHsn(csvQuery, { limit: csvLimit })
    : getHsnByRateSlabs(csvSlab).slice(0, csvLimit)
  const csvOut = exportToCSV(csvData as unknown as Record<string, unknown>[], { delimiter: csvDelimiter })

  // JSON export
  const [jsonSource, setJsonSource] = useState<'search'|'slab'>('search')
  const [jsonQuery, setJsonQuery] = useState('silk')
  const [jsonSlab, setJsonSlab] = useState(12)
  const [jsonLimit, setJsonLimit] = useState(10)
  const [jsonPretty, setJsonPretty] = useState(true)
  const jsonData: HsnCode[] = jsonSource === 'search'
    ? searchHsn(jsonQuery, { limit: jsonLimit })
    : getHsnByRateSlabs(jsonSlab).slice(0, jsonLimit)
  const jsonOut = exportToJSON(jsonData, { pretty: jsonPretty })

  // GSTR-1
  const gstr1Items = [
    { taxableValue: 50000,  gstRate: 5,  isInterState: false, cessRate: 0 },
    { taxableValue: 30000,  gstRate: 12, isInterState: false, cessRate: 0 },
    { taxableValue: 80000,  gstRate: 18, isInterState: true,  cessRate: 0 },
    { taxableValue: 200000, gstRate: 28, isInterState: true,  cessRate: 1 },
    { taxableValue: 10000,  gstRate: 5,  isInterState: true,  cessRate: 0 },
    { taxableValue: 5000,   gstRate: 0,  isInterState: false, cessRate: 0 },
  ]
  const gstr1 = generateGSTR1Summary(gstr1Items)

  const download = (content: string, name: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = name; a.click()
    URL.revokeObjectURL(url)
  }

  const tabs = [
    { id: 'bulk',  label: 'Bulk Validate', icon: CheckSquare },
    { id: 'csv',   label: 'CSV Export',    icon: FileText    },
    { id: 'json',  label: 'JSON Export',   icon: FileJson    },
    { id: 'gstr1', label: 'GSTR-1 Summary',icon: Download    },
  ] as const

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Bulk & Export</h1>
        <p className="text-sm text-gray-400">Validate hundreds of codes at once, export data in CSV/JSON, generate GSTR-1 rate summaries.</p>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-gray-800 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-sm transition-colors ${
              tab === id ? 'bg-orange-600/20 text-orange-400 border-b-2 border-orange-500' : 'text-gray-400 hover:text-gray-200'
            }`}>
            <Icon size={13} />{label}
          </button>
        ))}
      </div>

      {/* Bulk Validate */}
      {tab === 'bulk' && (
        <div className="space-y-4">
          <CodeSnippet code={`bulkValidateHsnCodes([${bulkCodes.slice(0,3).map(c => `'${c}'`).join(', ')}, ...])\n// → {\n//   valid: ${JSON.stringify(bulkResult.valid)},\n//   invalid: ${JSON.stringify(bulkResult.invalid)},\n//   summary: ${JSON.stringify(bulkResult.summary)}\n// }`} />
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="card p-4">
                <label className="label">HSN Codes (one per line)</label>
                <textarea
                  className="input h-40 resize-none font-mono text-xs"
                  value={bulkInput}
                  onChange={e => setBulkInput(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="stat-box text-center">
                  <div className="text-2xl font-bold text-white">{bulkResult.summary.total}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
                <div className="stat-box text-center">
                  <div className="text-2xl font-bold text-emerald-400">{bulkResult.summary.validCount}</div>
                  <div className="text-xs text-gray-500">Valid</div>
                </div>
                <div className="stat-box text-center">
                  <div className="text-2xl font-bold text-red-400">{bulkResult.summary.invalidCount}</div>
                  <div className="text-xs text-gray-500">Invalid</div>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="card p-4">
                <div className="text-xs text-emerald-400 font-medium mb-2">Valid ({bulkResult.valid.length})</div>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {bulkResult.valid.map(c => (
                    <div key={c} className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-emerald-500">✓</span>
                      <span className="text-emerald-300">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-4">
                <div className="text-xs text-red-400 font-medium mb-2">Invalid ({bulkResult.invalid.length})</div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {bulkResult.invalid.map(c => (
                    <div key={c} className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-red-500">✗</span>
                      <span className="text-red-300">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSV Export */}
      {tab === 'csv' && (
        <div className="space-y-4">
          <CodeSnippet code={`exportToCSV(data, { delimiter: '${csvDelimiter}' })\n// Converts array of objects to CSV string\n// Handles quoting, escaping, header inference`} />
          <div className="card p-4 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="label">Data Source</label>
                <select className="input" value={csvSource} onChange={e => setCsvSource(e.target.value as 'search'|'slab')}>
                  <option value="search">Text search</option>
                  <option value="slab">Rate slab</option>
                </select>
              </div>
              {csvSource === 'search' ? (
                <div>
                  <label className="label">Search Query</label>
                  <input className="input" value={csvQuery} onChange={e => setCsvQuery(e.target.value)} />
                </div>
              ) : (
                <div>
                  <label className="label">IGST Rate Slab (%)</label>
                  <select className="input" value={csvSlab} onChange={e => setCsvSlab(+e.target.value)}>
                    {[0,5,12,18,28].map(r => <option key={r} value={r}>{r}%</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="label">Limit</label>
                <input type="number" className="input" min={1} max={500} value={csvLimit} onChange={e => setCsvLimit(+e.target.value)} />
              </div>
              <div>
                <label className="label">Delimiter</label>
                <select className="input" value={csvDelimiter} onChange={e => setCsvDelimiter(e.target.value)}>
                  <option value=",">, (CSV)</option>
                  <option value="	">⇥ (TSV)</option>
                  <option value=";">; (EU)</option>
                  <option value="|">| (pipe)</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{csvData.length} rows</span>
              <button
                onClick={() => download(csvOut, 'hsn-codes.csv', 'text/csv')}
                className="btn-primary flex items-center gap-2"
              >
                <Download size={14} /> Download CSV
              </button>
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-2">Preview (first 15 rows)</div>
            <pre className="code-block text-gray-400 text-[10px] max-h-48 overflow-y-auto">
              {csvOut.split('\n').slice(0, 16).join('\n')}
              {csvOut.split('\n').length > 16 ? `\n… ${csvOut.split('\n').length - 16} more rows` : ''}
            </pre>
          </div>
        </div>
      )}

      {/* JSON Export */}
      {tab === 'json' && (
        <div className="space-y-4">
          <CodeSnippet code={`exportToJSON(data, { pretty: ${jsonPretty} })\n// Serializes to JSON string`} />
          <div className="card p-4 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="label">Source</label>
                <select className="input" value={jsonSource} onChange={e => setJsonSource(e.target.value as 'search'|'slab')}>
                  <option value="search">Text search</option>
                  <option value="slab">Rate slab</option>
                </select>
              </div>
              {jsonSource === 'search' ? (
                <div>
                  <label className="label">Query</label>
                  <input className="input" value={jsonQuery} onChange={e => setJsonQuery(e.target.value)} />
                </div>
              ) : (
                <div>
                  <label className="label">IGST Slab (%)</label>
                  <select className="input" value={jsonSlab} onChange={e => setJsonSlab(+e.target.value)}>
                    {[0,5,12,18,28].map(r => <option key={r} value={r}>{r}%</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="label">Limit</label>
                <input type="number" className="input" min={1} max={500} value={jsonLimit} onChange={e => setJsonLimit(+e.target.value)} />
              </div>
              <div>
                <label className="label">Format</label>
                <div className="flex gap-2 mt-1">
                  <button onClick={() => setJsonPretty(true)} className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${jsonPretty ? 'bg-orange-600 text-white' : 'btn-secondary'}`}>Pretty</button>
                  <button onClick={() => setJsonPretty(false)} className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${!jsonPretty ? 'bg-orange-600 text-white' : 'btn-secondary'}`}>Minified</button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{jsonData.length} records · {new Blob([jsonOut]).size} bytes</span>
              <button
                onClick={() => download(jsonOut, 'hsn-codes.json', 'application/json')}
                className="btn-primary flex items-center gap-2"
              >
                <FileJson size={14} /> Download JSON
              </button>
            </div>
          </div>
          <pre className="code-block text-emerald-300 text-[11px] max-h-64 overflow-y-auto">
            {jsonOut}
          </pre>
        </div>
      )}

      {/* GSTR-1 Summary */}
      {tab === 'gstr1' && (
        <div className="space-y-4">
          <CodeSnippet code={`generateGSTR1Summary(items)\n// items: Array<{ taxableValue, gstRate, isInterState?, cessRate? }>\n// → rate-wise aggregated summary`} />
          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-3 font-medium">Sample Items</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-gray-800">
                  <tr>
                    {['Taxable Value','GST Rate','Inter-state','Cess'].map(h => (
                      <th key={h} className="text-left px-3 py-1.5 text-gray-400 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {gstr1Items.map((item, i) => (
                    <tr key={i}>
                      <td className="px-3 py-1.5 font-mono text-gray-200">₹{item.taxableValue.toLocaleString()}</td>
                      <td className="px-3 py-1.5"><span className="badge-amber">{item.gstRate}%</span></td>
                      <td className="px-3 py-1.5">{item.isInterState ? <span className="badge-blue">IGST</span> : <span className="badge-green">CGST+SGST</span>}</td>
                      <td className="px-3 py-1.5 font-mono text-gray-400">{item.cessRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-800">
            <table className="w-full text-sm">
              <thead className="bg-gray-900 border-b border-gray-800">
                <tr>
                  {['Tax Rate','Count','Taxable Value','IGST','CGST','SGST','Cess','Total Tax'].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-medium text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {(gstr1 as Array<Record<string, number>>).map((row, i) => (
                  <tr key={i} className="hover:bg-gray-800/30">
                    <td className="px-3 py-2"><span className="badge-amber">{row.taxRate}%</span></td>
                    <td className="px-3 py-2 font-mono text-xs text-gray-300">{row.count}</td>
                    <td className="px-3 py-2 font-mono text-xs text-gray-200">₹{row.taxableValue.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono text-xs text-blue-300">₹{row.igst.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono text-xs text-emerald-300">₹{row.cgst.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono text-xs text-emerald-300">₹{row.sgst.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono text-xs text-gray-300">₹{row.cess.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono text-xs font-semibold text-amber-300">₹{row.totalTax.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => download(exportToJSON(gstr1), 'gstr1-summary.json', 'application/json')}
              className="btn-primary flex items-center gap-2"
            >
              <Download size={14} /> Download GSTR-1 JSON
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
