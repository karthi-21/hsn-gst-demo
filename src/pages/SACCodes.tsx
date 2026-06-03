import { useState, useEffect } from 'react'
import {
  getAllSac, getSacByCode, searchSac, getCodeDetails,
  type SacCode
} from 'hsn-code-package'
import { Layers } from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'

export default function SACCodes() {
  const [tab, setTab] = useState<'search'|'bycode'|'unified'>('search')

  // Search
  const [query, setQuery] = useState('construction')
  const [matchType, setMatchType] = useState<'contains'|'startsWith'|'exact'>('contains')
  const [limit, setLimit] = useState(20)
  const [results, setResults] = useState<SacCode[]>([])

  // By code
  const [code, setCode] = useState('9954')
  const [codeResult, setCodeResult] = useState<SacCode | undefined>()

  // Unified
  const [unifiedCode, setUnifiedCode] = useState('9954')
  const unifiedResult = (() => {
    try { return getCodeDetails(unifiedCode) } catch { return undefined }
  })()

  const allSac = getAllSac()

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return }
    setResults(searchSac(query, { matchType, limit }))
  }, [query, matchType, limit])

  useEffect(() => {
    setCodeResult(getSacByCode(code))
  }, [code])

  // Group SAC by top-level chapter (first 2-4 chars)
  const topLevel = allSac.filter(s => s.code.length <= 4)

  const tabs = [
    { id: 'search',  label: 'Search SAC'     },
    { id: 'bycode',  label: 'Lookup by Code' },
    { id: 'unified', label: 'HSN/SAC Unified'},
  ] as const

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-start gap-3">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">SAC Codes</h1>
          <p className="text-sm text-gray-400">Service Accounting Codes — 496 entries covering all taxable services.</p>
        </div>
        <span className="badge-purple ml-auto mt-1">{allSac.length} SAC codes</span>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-gray-800 pb-1">
        {tabs.map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-t-lg text-sm transition-colors ${
              tab === id ? 'bg-pink-600/20 text-pink-400 border-b-2 border-pink-500' : 'text-gray-400 hover:text-gray-200'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      {tab === 'search' && (
        <div className="space-y-4">
          <CodeSnippet code={`searchSac('${query}', { matchType: '${matchType}', limit: ${limit} })\n// → ${results.length} results`} />
          <div className="card p-4 grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Query</label>
              <input className="input" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. construction" />
            </div>
            <div>
              <label className="label">Match Type</label>
              <select className="input" value={matchType} onChange={e => setMatchType(e.target.value as typeof matchType)}>
                <option value="contains">contains</option>
                <option value="startsWith">startsWith</option>
                <option value="exact">exact</option>
              </select>
            </div>
            <div>
              <label className="label">Limit</label>
              <input type="number" className="input" min={1} max={496} value={limit} onChange={e => setLimit(+e.target.value)} />
            </div>
          </div>
          <div className="overflow-auto rounded-lg border border-gray-800 max-h-80">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-gray-900 border-b border-gray-800">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-400 w-28">SAC Code</th>
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-400">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {results.map(r => (
                  <tr key={r.code} className="hover:bg-gray-800/40 cursor-pointer" onClick={() => { setCode(r.code); setTab('bycode') }}>
                    <td className="px-3 py-2 font-mono text-pink-400 text-xs">{r.code}</td>
                    <td className="px-3 py-2 text-gray-300 text-xs">{r.description}</td>
                  </tr>
                ))}
                {results.length === 0 && query.length >= 2 && (
                  <tr><td colSpan={2} className="text-center py-6 text-gray-500 text-sm">No results</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* By Code */}
      {tab === 'bycode' && (
        <div className="space-y-4">
          <CodeSnippet code={`getSacByCode('${code}')\n// → ${codeResult ? JSON.stringify(codeResult) : 'undefined'}`} />
          <div className="card p-4">
            <label className="label">SAC Code</label>
            <input className="input font-mono" value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. 9954" />
          </div>
          {codeResult ? (
            <div className="card p-5 space-y-2">
              <div className="font-mono text-pink-400 text-xl font-bold">{codeResult.code}</div>
              <div className="text-gray-200 text-sm leading-relaxed">{codeResult.description}</div>
            </div>
          ) : code ? (
            <div className="card p-4 text-sm text-red-400">SAC code not found</div>
          ) : null}

          {/* Top-level SAC quick browse */}
          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-3 font-medium">Top-level SAC Chapters</div>
            <div className="grid sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {topLevel.map(s => (
                <button
                  key={s.code}
                  onClick={() => setCode(s.code)}
                  className="text-left px-3 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
                >
                  <div className="font-mono text-xs text-pink-400">{s.code}</div>
                  <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{s.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Unified HSN/SAC */}
      {tab === 'unified' && (
        <div className="space-y-4">
          <CodeSnippet code={`getCodeDetails('${unifiedCode}')\n// Searches both HSN and SAC datasets\n// → ${unifiedResult ? JSON.stringify(unifiedResult, null, 2) : 'undefined'}`} />
          <div className="card p-4">
            <label className="label">Code (HSN or SAC)</label>
            <input className="input font-mono" value={unifiedCode} onChange={e => setUnifiedCode(e.target.value)} placeholder="e.g. 9954 (SAC) or 52010011 (HSN)" />
            <div className="flex flex-wrap gap-2 mt-2">
              {[['9954','SAC'], ['99541','SAC'], ['52010011','HSN'], ['62011300','HSN'], ['39239000','HSN']].map(([c, t]) => (
                <button key={c} onClick={() => setUnifiedCode(c)}
                  className="font-mono text-[11px] bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded">
                  {c} <span className="text-gray-500">({t})</span>
                </button>
              ))}
            </div>
          </div>
          {unifiedResult ? (
            <div className={`card p-5 space-y-3 border ${unifiedResult.type === 'SAC' ? 'border-pink-800/50' : 'border-blue-800/50'}`}>
              <div className="flex items-center gap-3">
                <span className={unifiedResult.type === 'SAC' ? 'badge-purple' : 'badge-blue'}>
                  <Layers size={10} />{unifiedResult.type}
                </span>
                <span className="font-mono text-lg font-bold text-white">{unifiedResult.code}</span>
              </div>
              <div className="text-gray-200 text-sm leading-relaxed">{unifiedResult.description}</div>
            </div>
          ) : unifiedCode ? (
            <div className="card p-4 text-sm text-red-400">Code not found in HSN or SAC datasets</div>
          ) : null}

          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-2">Use case</div>
            <CodeSnippet code={`// When you have a mix of HSN and SAC codes on an invoice\nconst codes = ['52010011', '9954', '62011300', '99541']\nconst details = codes.map(c => getCodeDetails(c))\n// → [ { type: 'HSN', ... }, { type: 'SAC', ... }, ... ]`} />
          </div>
        </div>
      )}
    </div>
  )
}
