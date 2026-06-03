import { useState, useEffect } from 'react'
import {
  searchHsn, getHsnByExactCode, getDesByCode, getHsnChapter,
  getChapterSummary, findCodesByDescription, bulkValidateHsnCodes,
  getHsnByRateSlabs, getGstRateByCode, getStats,
  type HsnCode
} from 'hsn-code-package'
import { Search, Hash, BookOpen, Tags, CheckSquare, TrendingUp } from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'
import ResultTable from '../components/ResultTable'

type Tab = 'text' | 'code' | 'chapter' | 'keywords' | 'validate' | 'rates'

export default function HSNExplorer() {
  const [tab, setTab] = useState<Tab>('text')

  // Text search
  const [textQ, setTextQ] = useState('cotton')
  const [matchType, setMatchType] = useState<'contains'|'startsWith'|'exact'>('contains')
  const [limit, setLimit]     = useState(20)
  const [offset, setOffset]   = useState(0)
  const [textResults, setTextResults] = useState<HsnCode[]>([])

  // Code search
  const [codeQ, setCodeQ]     = useState('5201')
  const [exactCode, setExactCode] = useState('')
  const [codeResults, setCodeResults] = useState<HsnCode[]>([])
  const [exactResult, setExactResult] = useState<HsnCode | undefined>()

  // Chapter
  const [chapter, setChapter] = useState('52')
  const [chapterResults, setChapterResults] = useState<HsnCode[]>([])
  const [chapterSummary, setChapterSummary] = useState<ReturnType<typeof getChapterSummary>>(null)

  // Multi-keyword
  const [kwRaw, setKwRaw]     = useState('cotton, carded')
  const [kwResults, setKwResults] = useState<HsnCode[]>([])

  // Bulk validate
  const [bulkRaw, setBulkRaw] = useState('52010011\n00000000\n62011300\n99999999\n01011010')
  const [bulkResult, setBulkResult] = useState<ReturnType<typeof bulkValidateHsnCodes> | null>(null)

  // Rate slab
  const [slab, setSlab]       = useState(5)
  const [slabResults, setSlabResults] = useState<HsnCode[]>([])

  const stats = getStats()

  useEffect(() => {
    if (textQ.trim().length < 2) { setTextResults([]); return }
    setTextResults(searchHsn(textQ, { matchType, limit, offset }))
  }, [textQ, matchType, limit, offset])

  useEffect(() => {
    setCodeResults(getDesByCode(codeQ))
  }, [codeQ])

  useEffect(() => {
    setExactResult(getHsnByExactCode(exactCode))
  }, [exactCode])

  useEffect(() => {
    setChapterResults(getHsnChapter(chapter))
    setChapterSummary(getChapterSummary(chapter))
  }, [chapter])

  useEffect(() => {
    const kws = kwRaw.split(',').map(k => k.trim()).filter(Boolean)
    if (kws.length > 0) setKwResults(findCodesByDescription(kws))
  }, [kwRaw])

  useEffect(() => {
    setSlabResults(getHsnByRateSlabs(slab))
  }, [slab])

  const runBulk = () => {
    const codes = bulkRaw.split('\n').map(s => s.trim()).filter(Boolean)
    setBulkResult(bulkValidateHsnCodes(codes))
  }

  const tabs: { id: Tab; label: string; icon: typeof Search }[] = [
    { id: 'text',     label: 'Text Search',    icon: Search      },
    { id: 'code',     label: 'By Code',        icon: Hash        },
    { id: 'chapter',  label: 'Chapter Browse', icon: BookOpen    },
    { id: 'keywords', label: 'Multi-keyword',  icon: Tags        },
    { id: 'validate', label: 'Bulk Validate',  icon: CheckSquare },
    { id: 'rates',    label: 'Rate Slabs',     icon: TrendingUp  },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-xl font-bold text-white">HSN Explorer</h1>
          <span className="badge-blue">{stats.totalCodes.toLocaleString()} codes</span>
          <span className="badge-blue">{stats.chapterCount} chapters</span>
        </div>
        <p className="text-sm text-gray-400">Browse, search, and validate HSN codes across all 6 lookup modes.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-gray-800 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-sm transition-colors ${
              tab === id
                ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* ── Text Search ── */}
      {tab === 'text' && (
        <div className="space-y-4">
          <CodeSnippet code={`searchHsn('${textQ}', { matchType: '${matchType}', limit: ${limit}, offset: ${offset} })\n// → ${textResults.length} results`} />
          <div className="card p-4 space-y-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="label">Query</label>
                <input className="input" value={textQ} onChange={e => { setTextQ(e.target.value); setOffset(0) }} placeholder="e.g. cotton" />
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
                <input className="input" type="number" min={1} max={500} value={limit} onChange={e => setLimit(+e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">{textResults.length} results</span>
              <div className="flex gap-2 ml-auto">
                <button className="btn-secondary text-xs" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))}>← Prev</button>
                <span className="text-xs text-gray-500 self-center">offset: {offset}</span>
                <button className="btn-secondary text-xs" disabled={textResults.length < limit} onClick={() => setOffset(offset + limit)}>Next →</button>
              </div>
            </div>
          </div>
          <ResultTable rows={textResults} maxHeight="350px" />
        </div>
      )}

      {/* ── By Code ── */}
      {tab === 'code' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Partial */}
            <div className="space-y-3">
              <CodeSnippet code={`getDesByCode('${codeQ}')\n// partial match — ${codeResults.length} codes`} />
              <div className="card p-4">
                <label className="label">Partial code lookup</label>
                <input className="input" value={codeQ} onChange={e => setCodeQ(e.target.value)} placeholder="e.g. 5201" />
              </div>
              <ResultTable rows={codeResults} maxHeight="280px" />
            </div>
            {/* Exact */}
            <div className="space-y-3">
              <CodeSnippet code={`getHsnByExactCode('${exactCode}')\n// → ${exactResult ? `{ code: '${exactResult.code}' }` : 'undefined'}`} />
              <div className="card p-4">
                <label className="label">Exact code lookup</label>
                <input className="input" value={exactCode} onChange={e => setExactCode(e.target.value)} placeholder="e.g. 52010011" />
              </div>
              {exactResult ? (
                <div className="card p-4 space-y-2">
                  <div className="text-xs text-gray-500">Result</div>
                  <div className="font-mono text-blue-400">{exactResult.code}</div>
                  <div className="text-sm text-gray-300 leading-relaxed">{exactResult.description}</div>
                  {(() => {
                    const rate = getGstRateByCode(exactResult.code)
                    return rate ? (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="badge-amber">IGST {rate.igstRate}%</span>
                        <span className="badge-blue">CGST {rate.cgstRate}%</span>
                        <span className="badge-blue">SGST {rate.sgstRate}%</span>
                        {rate.cessRate > 0 && <span className="badge-red">Cess {rate.cessRate}%</span>}
                      </div>
                    ) : null
                  })()}
                </div>
              ) : exactCode ? (
                <div className="card p-4 text-sm text-red-400">Code not found</div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* ── Chapter Browse ── */}
      {tab === 'chapter' && (
        <div className="space-y-4">
          <CodeSnippet code={`getChapterSummary('${chapter}')\n// → { chapter: '${chapter}', totalCodes: ${chapterSummary?.totalCodes ?? 0}, codeRange: ${chapterSummary ? `{ from: '${chapterSummary.codeRange.from}', to: '${chapterSummary.codeRange.to}' }` : 'null'} }`} />
          <div className="card p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Chapter (1–99)</label>
              <input className="input" value={chapter} onChange={e => setChapter(e.target.value)} placeholder="e.g. 52" />
            </div>
            {chapterSummary && (
              <div className="grid grid-cols-3 gap-2 self-end">
                <div className="stat-box">
                  <div className="text-lg font-bold text-white">{chapterSummary.totalCodes}</div>
                  <div className="text-xs text-gray-500">Codes</div>
                </div>
                <div className="stat-box">
                  <div className="text-sm font-mono text-blue-400">{chapterSummary.codeRange.from.slice(0,8)}</div>
                  <div className="text-xs text-gray-500">First</div>
                </div>
                <div className="stat-box">
                  <div className="text-sm font-mono text-blue-400">{chapterSummary.codeRange.to.slice(0,8)}</div>
                  <div className="text-xs text-gray-500">Last</div>
                </div>
              </div>
            )}
          </div>
          <ResultTable rows={chapterResults} maxHeight="380px" />
        </div>
      )}

      {/* ── Multi-keyword ── */}
      {tab === 'keywords' && (
        <div className="space-y-4">
          <CodeSnippet code={`findCodesByDescription([${kwRaw.split(',').map(k => `'${k.trim()}'`).join(', ')}])\n// AND match — ${kwResults.length} results`} />
          <div className="card p-4">
            <label className="label">Keywords (comma-separated — all must appear)</label>
            <input className="input" value={kwRaw} onChange={e => setKwRaw(e.target.value)} placeholder="e.g. cotton, carded" />
            <p className="text-xs text-gray-500 mt-2">Every keyword must be present in the description (AND logic).</p>
          </div>
          <ResultTable rows={kwResults} maxHeight="380px" />
        </div>
      )}

      {/* ── Bulk Validate ── */}
      {tab === 'validate' && (
        <div className="space-y-4">
          <CodeSnippet code={`bulkValidateHsnCodes(['52010011', '00000000', ...])\n// → { valid: [...], invalid: [...], summary: { total, validCount, invalidCount } }`} />
          <div className="card p-4 space-y-3">
            <label className="label">One code per line</label>
            <textarea
              className="input h-28 resize-none font-mono text-xs"
              value={bulkRaw}
              onChange={e => setBulkRaw(e.target.value)}
            />
            <button className="btn-primary" onClick={runBulk}>Validate All</button>
          </div>
          {bulkResult && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="card p-4 space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-emerald-400">Valid ({bulkResult.valid.length})</span>
                  <span className="badge-green">{bulkResult.summary.validCount}/{bulkResult.summary.total}</span>
                </div>
                {bulkResult.valid.map(c => (
                  <div key={c} className="font-mono text-xs text-emerald-300 flex items-center gap-2">
                    <span className="text-emerald-500">✓</span> {c}
                  </div>
                ))}
              </div>
              <div className="card p-4 space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-red-400">Invalid ({bulkResult.invalid.length})</span>
                  <span className="badge-red">{bulkResult.summary.invalidCount}/{bulkResult.summary.total}</span>
                </div>
                {bulkResult.invalid.map(c => (
                  <div key={c} className="font-mono text-xs text-red-300 flex items-center gap-2">
                    <span className="text-red-500">✗</span> {c}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Rate Slabs ── */}
      {tab === 'rates' && (
        <div className="space-y-4">
          <CodeSnippet code={`getHsnByRateSlabs(${slab})\n// → ${slabResults.length} HSN codes taxed at ${slab}% IGST`} />
          <div className="card p-4">
            <label className="label">IGST Rate Slab (%)</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {[0, 5, 12, 18, 28].map(r => (
                <button
                  key={r}
                  onClick={() => setSlab(r)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    slab === r ? 'bg-blue-600 text-white' : 'btn-secondary'
                  }`}
                >
                  {r}%
                </button>
              ))}
              <input
                type="number"
                className="input w-24"
                value={slab}
                onChange={e => setSlab(+e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">{slabResults.length} codes at {slab}% IGST</span>
          </div>
          <ResultTable rows={slabResults} maxHeight="380px" />
        </div>
      )}
    </div>
  )
}
