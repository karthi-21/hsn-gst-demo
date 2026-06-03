import { useState } from 'react'
import {
  calculateTax, calculateGSTBreakdown, reverseCalculateTax,
  getApplicableTaxType, applyRoundOffRules, groupItemsByTaxRate,
  type GSTBreakdown, type TaxResult, type ReverseTaxResult
} from 'hsn-code-package'
import CodeSnippet from '../components/CodeSnippet'

type Tab = 'simple' | 'breakdown' | 'reverse' | 'taxtype' | 'grouping' | 'roundoff'

function TaxRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-3 py-2 rounded-lg ${highlight ? 'bg-blue-600/20 border border-blue-800' : 'bg-gray-800/50'}`}>
      <span className={`text-xs ${highlight ? 'text-blue-200 font-medium' : 'text-gray-400'}`}>{label}</span>
      <span className={`font-mono text-xs font-semibold ${highlight ? 'text-blue-200' : 'text-gray-200'}`}>{value}</span>
    </div>
  )
}

export default function GSTCalculator() {
  const [tab, setTab] = useState<Tab>('breakdown')

  // Simple tax
  const [simpleAmt, setSimpleAmt] = useState(10000)
  const [simpleRate, setSimpleRate] = useState(18)
  const simpleTax: TaxResult = calculateTax(simpleAmt, simpleRate)

  // GST Breakdown
  const [bdAmt, setBdAmt] = useState(10000)
  const [bdRate, setBdRate] = useState(18)
  const [bdInter, setBdInter] = useState(false)
  const [bdCess, setBdCess] = useState(0)
  const bd: GSTBreakdown = calculateGSTBreakdown(bdAmt, bdRate, { isInterState: bdInter, cessRate: bdCess })

  // Reverse
  const [revTotal, setRevTotal] = useState(11800)
  const [revRate, setRevRate] = useState(18)
  const rev: ReverseTaxResult = reverseCalculateTax(revTotal, revRate)

  // Tax type
  const [supState, setSupState] = useState('27')
  const [posState, setPosState] = useState('33')
  const taxType = getApplicableTaxType(supState, posState)

  // Round off
  const [roAmt, setRoAmt] = useState(10.005)
  const roResult = applyRoundOffRules(roAmt)

  // Grouping
  const groupItems = [
    { name: 'Cotton Shirt',   taxableValue: 500,  gstRate: 5  },
    { name: 'Gold Ring',      taxableValue: 15000, gstRate: 3  },
    { name: 'Plastic Chair',  taxableValue: 2000, gstRate: 18 },
    { name: 'Tea',            taxableValue: 200,  gstRate: 5  },
    { name: 'Laptop',         taxableValue: 80000, gstRate: 18 },
    { name: 'Car',            taxableValue: 600000, gstRate: 28 },
  ]
  const grouped = groupItemsByTaxRate(groupItems)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'breakdown', label: 'GST Breakdown'   },
    { id: 'simple',    label: 'Simple Tax'      },
    { id: 'reverse',   label: 'Reverse Tax'     },
    { id: 'taxtype',   label: 'Tax Type'        },
    { id: 'grouping',  label: 'Group by Rate'   },
    { id: 'roundoff',  label: 'Round-off Rules' },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">GST Calculator</h1>
        <p className="text-sm text-gray-400">Pure, rate-agnostic helpers — you supply the rate, they do the math.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-gray-800 pb-1">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-t-lg text-sm transition-colors ${
              tab === id
                ? 'bg-emerald-600/20 text-emerald-400 border-b-2 border-emerald-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* GST Breakdown */}
      {tab === 'breakdown' && (
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <CodeSnippet code={`calculateGSTBreakdown(${bdAmt}, ${bdRate}, {\n  isInterState: ${bdInter},\n  cessRate: ${bdCess}\n})\n// → {\n//   cgst: ${bd.cgst}, sgst: ${bd.sgst},\n//   igst: ${bd.igst}, cess: ${bd.cess},\n//   totalTax: ${bd.totalTax},\n//   grandTotal: ${bd.grandTotal}\n// }`} />
            <div className="card p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Taxable Amount (₹)</label>
                  <input type="number" className="input" value={bdAmt} onChange={e => setBdAmt(+e.target.value)} />
                </div>
                <div>
                  <label className="label">GST Rate (%)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 3, 5, 12, 18, 28].map(r => (
                      <button key={r} onClick={() => setBdRate(r)}
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${bdRate === r ? 'bg-emerald-600 text-white' : 'btn-secondary'}`}>
                        {r}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Cess Rate (%)</label>
                  <input type="number" className="input" min={0} value={bdCess} onChange={e => setBdCess(+e.target.value)} />
                </div>
                <div>
                  <label className="label">Supply Type</label>
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => setBdInter(false)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${!bdInter ? 'bg-emerald-600 text-white' : 'btn-secondary'}`}>
                      Intra-state
                    </button>
                    <button onClick={() => setBdInter(true)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${bdInter ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
                      Inter-state
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card p-4 space-y-2">
            <div className="text-xs text-gray-500 mb-3 font-mono">Result</div>
            <TaxRow label="Taxable Amount"  value={`₹${bd.taxableAmount.toLocaleString()}`} />
            {!bdInter ? (
              <>
                <TaxRow label={`CGST @ ${bdRate/2}%`}  value={`₹${bd.cgst}`} />
                <TaxRow label={`SGST @ ${bdRate/2}%`}  value={`₹${bd.sgst}`} />
              </>
            ) : (
              <TaxRow label={`IGST @ ${bdRate}%`}  value={`₹${bd.igst}`} />
            )}
            {bd.cess > 0 && <TaxRow label={`Cess @ ${bdCess}%`} value={`₹${bd.cess}`} />}
            <TaxRow label="Total Tax"        value={`₹${bd.totalTax}`} />
            <TaxRow label="Grand Total"      value={`₹${bd.grandTotal.toLocaleString()}`} highlight />
          </div>
        </div>
      )}

      {/* Simple Tax */}
      {tab === 'simple' && (
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <CodeSnippet code={`calculateTax(${simpleAmt}, ${simpleRate})\n// → {\n//   taxableAmount: ${simpleTax.taxableAmount},\n//   rate: ${simpleTax.rate},\n//   taxAmount: ${simpleTax.taxAmount},\n//   total: ${simpleTax.total}\n// }`} />
            <div className="card p-4 space-y-3">
              <div>
                <label className="label">Amount (₹)</label>
                <input type="number" className="input" value={simpleAmt} onChange={e => setSimpleAmt(+e.target.value)} />
              </div>
              <div>
                <label className="label">Tax Rate (%)</label>
                <input type="number" className="input" value={simpleRate} onChange={e => setSimpleRate(+e.target.value)} />
              </div>
            </div>
          </div>
          <div className="card p-4 space-y-2 h-fit">
            <TaxRow label="Taxable Amount" value={`₹${simpleTax.taxableAmount.toLocaleString()}`} />
            <TaxRow label={`Tax @ ${simpleTax.rate}%`} value={`₹${simpleTax.taxAmount.toLocaleString()}`} />
            <TaxRow label="Total" value={`₹${simpleTax.total.toLocaleString()}`} highlight />
          </div>
        </div>
      )}

      {/* Reverse Tax */}
      {tab === 'reverse' && (
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-4">
            <CodeSnippet code={`reverseCalculateTax(${revTotal}, ${revRate})\n// Extracts base amount from tax-inclusive total\n// → {\n//   grandTotal: ${rev.grandTotal},\n//   taxableAmount: ${rev.taxableAmount},\n//   taxAmount: ${rev.taxAmount},\n//   rate: ${rev.rate}\n// }`} />
            <div className="card p-4 space-y-3">
              <div>
                <label className="label">Tax-inclusive Grand Total (₹)</label>
                <input type="number" className="input" value={revTotal} onChange={e => setRevTotal(+e.target.value)} />
              </div>
              <div>
                <label className="label">GST Rate (%)</label>
                <div className="flex flex-wrap gap-1.5">
                  {[5, 12, 18, 28].map(r => (
                    <button key={r} onClick={() => setRevRate(r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${revRate === r ? 'bg-emerald-600 text-white' : 'btn-secondary'}`}>
                      {r}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="card p-4 space-y-2 h-fit">
            <div className="text-xs text-gray-500 mb-2">Extracted values</div>
            <TaxRow label="Grand Total (input)"   value={`₹${rev.grandTotal.toLocaleString()}`} />
            <TaxRow label="Taxable Amount (base)" value={`₹${rev.taxableAmount.toLocaleString()}`} highlight />
            <TaxRow label={`Tax @ ${rev.rate}%`}  value={`₹${rev.taxAmount.toLocaleString()}`} />
          </div>
        </div>
      )}

      {/* Tax Type */}
      {tab === 'taxtype' && (
        <div className="space-y-4">
          <CodeSnippet code={`getApplicableTaxType('${supState}', '${posState}')\n// → '${taxType}'\n// Returns CGST_SGST when state codes match, IGST otherwise`} />
          <div className="card p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Supplier State Code</label>
              <input className="input font-mono" value={supState} onChange={e => setSupState(e.target.value)} placeholder="e.g. 27" />
              <p className="text-xs text-gray-500 mt-1">e.g. 27 = Maharashtra, 29 = Karnataka, 33 = Tamil Nadu</p>
            </div>
            <div>
              <label className="label">Place of Supply State Code</label>
              <input className="input font-mono" value={posState} onChange={e => setPosState(e.target.value)} placeholder="e.g. 33" />
            </div>
          </div>
          <div className={`card p-6 text-center ${taxType === 'CGST_SGST' ? 'border-emerald-700' : 'border-blue-700'}`}>
            <div className={`text-3xl font-bold mb-2 ${taxType === 'CGST_SGST' ? 'text-emerald-400' : 'text-blue-400'}`}>
              {taxType}
            </div>
            <div className="text-sm text-gray-400">
              {taxType === 'CGST_SGST'
                ? 'Same state → intra-state supply → split equally into CGST + SGST'
                : 'Different states → inter-state supply → single IGST levy'
              }
            </div>
            <div className="flex justify-center gap-4 mt-4">
              <div className="text-center">
                <div className="text-xs text-gray-500">Supplier</div>
                <div className="font-mono text-lg text-gray-200">{supState}</div>
              </div>
              <div className="text-center self-center text-gray-600">→</div>
              <div className="text-center">
                <div className="text-xs text-gray-500">Place of Supply</div>
                <div className="font-mono text-lg text-gray-200">{posState}</div>
              </div>
              <div className="text-center self-center">
                <span className={taxType === 'CGST_SGST' ? 'badge-green' : 'badge-blue'}>
                  {supState === posState ? 'same state' : 'different states'}
                </span>
              </div>
            </div>
          </div>

          {/* State code reference */}
          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-2 font-medium">Common State Codes</div>
            <div className="flex flex-wrap gap-2">
              {[['01','JK'],['02','HP'],['03','PB'],['06','HR'],['07','DL'],['08','RJ'],['09','UP'],['10','BR'],['19','WB'],['20','JH'],['21','OD'],['22','CG'],['23','MP'],['24','GJ'],['27','MH'],['28','AP'],['29','KA'],['30','GA'],['32','KL'],['33','TN'],['36','TS']].map(([code, state]) => (
                <button
                  key={code}
                  className="font-mono text-[11px] bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded transition-colors"
                  onClick={() => setSupState(code)}
                  title={state}
                >
                  {code} <span className="text-gray-500">{state}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Group by rate */}
      {tab === 'grouping' && (
        <div className="space-y-4">
          <CodeSnippet code={`groupItemsByTaxRate(items)\n// Groups any array of { gstRate, ... } by tax rate\n// Useful for GSTR-1 summaries and invoice sectioning`} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(grouped).sort((a, b) => +a[0] - +b[0]).map(([rate, items]) => (
              <div key={rate} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="badge-amber">{rate}% GST</span>
                  <span className="text-xs text-gray-500">{items.length} item{items.length > 1 ? 's' : ''}</span>
                </div>
                {items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5 border-t border-gray-800 first:border-0">
                    <span className="text-xs text-gray-300">{(item as { name: string }).name}</span>
                    <span className="text-xs font-mono text-gray-400">₹{(item as { taxableValue: number }).taxableValue.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Round-off */}
      {tab === 'roundoff' && (
        <div className="space-y-4">
          <CodeSnippet code={`applyRoundOffRules(${roAmt})\n// → ${roResult}\n// Half-up rounding to 2 decimal places`} />
          <div className="card p-4 grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Amount</label>
              <input type="number" step="0.001" className="input font-mono" value={roAmt} onChange={e => setRoAmt(+e.target.value)} />
            </div>
            <div className="stat-box justify-center">
              <div className="text-xs text-gray-500">Rounded Result</div>
              <div className="text-3xl font-bold font-mono text-white">{roResult}</div>
            </div>
          </div>
          <div className="card p-4">
            <div className="text-xs text-gray-500 mb-3">Common edge cases</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[10.005, 10.0049, 0.125, 2.255, 99.9999, 100.004, 1.2345, 0.005].map(v => (
                <button
                  key={v}
                  onClick={() => setRoAmt(v)}
                  className="card p-2 text-center hover:border-blue-700 transition-colors"
                >
                  <div className="font-mono text-xs text-gray-300">{v}</div>
                  <div className="font-mono text-xs text-emerald-400 mt-1">→ {applyRoundOffRules(v)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
