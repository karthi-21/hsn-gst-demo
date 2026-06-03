import { useState } from 'react'
import {
  validateGSTIN, formatGSTIN, getStateFromGSTIN,
  isValidPAN, getGSTINComponents
} from 'hsn-code-package'
import { Shield, CheckCircle2, XCircle, User } from 'lucide-react'
import CodeSnippet from '../components/CodeSnippet'

const SAMPLE_GSTINS = [
  '27AAPFU0939F1ZV',
  '29GGGGG1314R9Z6',
  '33AAACH7409R1Z3',
  '07AAACR5055K1ZA',
  '19AABCT3518Q1ZX',  // invalid checksum
  'INVALID123',
]

const SAMPLE_PANS = ['AAPFU0939F', 'AAACH7409R', 'ABCDE1234F', 'INVALID123']

export default function GSTINValidator() {
  const [gstin, setGstin] = useState('27AAPFU0939F1ZV')
  const [pan, setPan]     = useState('AAPFU0939F')
  const [tab, setTab]     = useState<'gstin'|'pan'|'components'|'batch'>('gstin')

  // Batch
  const [batchRaw, setBatchRaw] = useState(SAMPLE_GSTINS.join('\n'))

  const formatted  = formatGSTIN(gstin)
  const validation = validateGSTIN(formatted)
  let stateName = ''
  try { stateName = getStateFromGSTIN(formatted) } catch {}
  const components = (() => {
    try { return getGSTINComponents(formatted) } catch { return null }
  })()

  const panValid = isValidPAN(pan)

  const batchResults = batchRaw.split('\n').filter(Boolean).map(raw => {
    const fmt = formatGSTIN(raw.trim())
    const v   = validateGSTIN(fmt)
    return { raw: raw.trim(), formatted: fmt, ...v }
  })

  const tabs = [
    { id: 'gstin',      label: 'GSTIN Validator',   icon: Shield },
    { id: 'components', label: 'Components Decoder', icon: User   },
    { id: 'pan',        label: 'PAN Validator',      icon: CheckCircle2 },
    { id: 'batch',      label: 'Batch Validate',     icon: Shield },
  ] as const

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">GSTIN & PAN Validation</h1>
        <p className="text-sm text-gray-400">Format check, MOD-36 checksum, state decode, PAN structure validation.</p>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-gray-800 pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id as typeof tab)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-sm transition-colors ${
              tab === id ? 'bg-purple-600/20 text-purple-400 border-b-2 border-purple-500' : 'text-gray-400 hover:text-gray-200'
            }`}>
            <Icon size={13} />{label}
          </button>
        ))}
      </div>

      {/* GSTIN Validator */}
      {tab === 'gstin' && (
        <div className="space-y-4">
          <CodeSnippet code={`validateGSTIN('${formatted}')\n// → ${JSON.stringify(validation, null, 2)}`} />
          <div className="card p-4 space-y-3">
            <label className="label">Enter GSTIN (15 characters)</label>
            <input
              className="input font-mono tracking-wider text-lg uppercase"
              value={gstin}
              onChange={e => setGstin(e.target.value.toUpperCase())}
              placeholder="e.g. 27AAPFU0939F1ZV"
              maxLength={15}
            />
            <div className="flex flex-wrap gap-2">
              {SAMPLE_GSTINS.map(g => (
                <button key={g} onClick={() => setGstin(g)}
                  className="font-mono text-[11px] bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded transition-colors">
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className={`card p-5 border ${validation.isValid ? 'border-emerald-700/50' : 'border-red-700/50'}`}>
            <div className="flex items-center gap-3 mb-4">
              {validation.isValid
                ? <CheckCircle2 size={22} className="text-emerald-400" />
                : <XCircle size={22} className="text-red-400" />
              }
              <span className={`text-lg font-semibold ${validation.isValid ? 'text-emerald-400' : 'text-red-400'}`}>
                {validation.isValid ? 'Valid GSTIN' : 'Invalid GSTIN'}
              </span>
              {validation.error && (
                <span className="text-sm text-red-300 ml-2">{validation.error}</span>
              )}
            </div>

            {validation.isValid && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  ['State Code',    validation.stateCode   ?? '–'],
                  ['State Name',    validation.stateName   ?? '–'],
                  ['PAN Number',    validation.panNumber   ?? '–'],
                  ['Entity Number', validation.entityNumber ?? '–'],
                  ['Check Digit',   validation.checkDigit  ?? '–'],
                ].map(([k, v]) => (
                  <div key={k} className="bg-gray-800/50 rounded-lg px-3 py-2.5">
                    <div className="text-xs text-gray-500 mb-0.5">{k}</div>
                    <div className="font-mono text-sm text-gray-200 font-medium">{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Visual breakdown */}
          {formatted.length === 15 && (
            <div className="card p-4">
              <div className="text-xs text-gray-500 mb-3">GSTIN Structure</div>
              <div className="flex gap-1 font-mono text-sm overflow-x-auto pb-2">
                {[
                  { chars: formatted.slice(0, 2),   label: 'State Code',    color: 'bg-blue-600/30 border-blue-700 text-blue-300' },
                  { chars: formatted.slice(2, 12),  label: 'PAN',           color: 'bg-purple-600/30 border-purple-700 text-purple-300' },
                  { chars: formatted.slice(12, 13), label: 'Entity No.',    color: 'bg-amber-600/30 border-amber-700 text-amber-300' },
                  { chars: formatted.slice(13, 14), label: 'Z (default)',   color: 'bg-gray-600/30 border-gray-700 text-gray-300' },
                  { chars: formatted.slice(14, 15), label: 'Check Digit',   color: 'bg-emerald-600/30 border-emerald-700 text-emerald-300' },
                ].map(({ chars, label, color }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <div className={`border rounded px-2 py-1.5 font-mono tracking-widest ${color}`}>
                      {chars}
                    </div>
                    <div className="text-[9px] text-gray-500 text-center whitespace-nowrap">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Components Decoder */}
      {tab === 'components' && (
        <div className="space-y-4">
          <CodeSnippet code={`getGSTINComponents('${formatted}')\n// Decodes without running checksum verification\n// → ${components ? JSON.stringify(components, null, 2) : 'throws on malformed'}`} />
          <div className="card p-4">
            <label className="label">GSTIN</label>
            <input className="input font-mono uppercase" value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())} maxLength={15} />
          </div>
          {components ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(components).map(([k, v]) => (
                <div key={k} className="stat-box">
                  <div className="text-xs text-gray-500">{k}</div>
                  <div className="font-mono text-sm text-white font-medium">{v}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-4 text-sm text-red-400">Malformed GSTIN — cannot decode components</div>
          )}

          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-2">formatGSTIN — strips whitespace, uppercases</div>
            <CodeSnippet code={`formatGSTIN('  27aapfu0939f1zv  ')\n// → '27AAPFU0939F1ZV'`} />
          </div>
        </div>
      )}

      {/* PAN Validator */}
      {tab === 'pan' && (
        <div className="space-y-4">
          <CodeSnippet code={`isValidPAN('${pan}')\n// → ${panValid}\n// Pattern: [A-Z]{5}[0-9]{4}[A-Z]{1}`} />
          <div className="card p-4 space-y-3">
            <label className="label">PAN Number (10 characters)</label>
            <input
              className="input font-mono tracking-widest text-lg uppercase"
              value={pan}
              onChange={e => setPan(e.target.value.toUpperCase())}
              placeholder="e.g. AAPFU0939F"
              maxLength={10}
            />
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PANS.map(p => (
                <button key={p} onClick={() => setPan(p)}
                  className="font-mono text-[11px] bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded">
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className={`card p-5 flex items-center gap-4 border ${panValid ? 'border-emerald-700/50' : 'border-red-700/50'}`}>
            {panValid ? <CheckCircle2 size={28} className="text-emerald-400" /> : <XCircle size={28} className="text-red-400" />}
            <div>
              <div className={`text-lg font-semibold ${panValid ? 'text-emerald-400' : 'text-red-400'}`}>
                {panValid ? 'Valid PAN format' : 'Invalid PAN format'}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">Format: 5 uppercase letters + 4 digits + 1 uppercase letter</div>
            </div>
          </div>

          {pan.length === 10 && (
            <div className="card p-4">
              <div className="text-xs text-gray-500 mb-3">PAN Structure</div>
              <div className="flex gap-1 font-mono text-sm">
                {[
                  { chars: pan.slice(0,3), label: 'Series',      color: 'bg-blue-600/30 border-blue-700 text-blue-300' },
                  { chars: pan.slice(3,4), label: 'Entity Type', color: 'bg-purple-600/30 border-purple-700 text-purple-300' },
                  { chars: pan.slice(4,5), label: 'First Letter',color: 'bg-amber-600/30 border-amber-700 text-amber-300' },
                  { chars: pan.slice(5,9), label: 'Number',      color: 'bg-gray-600/30 border-gray-700 text-gray-300' },
                  { chars: pan.slice(9),   label: 'Check Alpha', color: 'bg-emerald-600/30 border-emerald-700 text-emerald-300' },
                ].map(({ chars, label, color }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <div className={`border rounded px-2 py-1.5 tracking-widest ${color}`}>{chars}</div>
                    <div className="text-[9px] text-gray-500 text-center whitespace-nowrap">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-xs text-gray-500">
                Entity type 4th char: P=Person, C=Company, H=HUF, F=Firm, A=AOP, B=BOI, G=Govt, J=Artificial Jurdical Person, L=Local, T=Trust
              </div>
            </div>
          )}
        </div>
      )}

      {/* Batch */}
      {tab === 'batch' && (
        <div className="space-y-4">
          <CodeSnippet code={`// Validate many GSTINs — runs validateGSTIN on each\nconst results = gstins.map(g => validateGSTIN(formatGSTIN(g)))`} />
          <div className="card p-4">
            <label className="label">One GSTIN per line</label>
            <textarea className="input h-32 resize-none font-mono text-xs" value={batchRaw} onChange={e => setBatchRaw(e.target.value)} />
          </div>
          <div className="space-y-2">
            {batchResults.map((r, i) => (
              <div key={i} className={`card p-3 flex items-center gap-3 border ${r.isValid ? 'border-emerald-800/50' : 'border-red-800/50'}`}>
                {r.isValid
                  ? <CheckCircle2 size={15} className="text-emerald-400 flex-shrink-0" />
                  : <XCircle size={15} className="text-red-400 flex-shrink-0" />
                }
                <span className="font-mono text-sm text-gray-200 w-40 flex-shrink-0">{r.formatted}</span>
                {r.isValid ? (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge-blue">{r.stateName}</span>
                    <span className="badge-purple">{r.panNumber}</span>
                  </div>
                ) : (
                  <span className="text-xs text-red-300">{r.error}</span>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-3 text-sm">
            <span className="badge-green">{batchResults.filter(r => r.isValid).length} valid</span>
            <span className="badge-red">{batchResults.filter(r => !r.isValid).length} invalid</span>
          </div>
        </div>
      )}
    </div>
  )
}
