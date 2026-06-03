interface Props {
  rows: Array<{ code: string; description: string; badge?: string }>
  maxHeight?: string
  onSelect?: (code: string) => void
}

export default function ResultTable({ rows, maxHeight = '300px', onSelect }: Props) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">No results</div>
    )
  }

  return (
    <div className="overflow-auto rounded-lg border border-gray-800" style={{ maxHeight }}>
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-gray-900 border-b border-gray-800">
          <tr>
            <th className="text-left px-3 py-2 text-xs font-medium text-gray-400 w-32">Code</th>
            <th className="text-left px-3 py-2 text-xs font-medium text-gray-400">Description</th>
            {rows.some(r => r.badge) && <th className="text-left px-3 py-2 text-xs font-medium text-gray-400 w-20">Rate</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800/60">
          {rows.map((r, i) => (
            <tr
              key={i}
              onClick={() => onSelect?.(r.code)}
              className={`hover:bg-gray-800/40 transition-colors ${onSelect ? 'cursor-pointer' : ''}`}
            >
              <td className="px-3 py-2 font-mono text-blue-400 text-xs whitespace-nowrap">{r.code}</td>
              <td className="px-3 py-2 text-gray-300 text-xs leading-relaxed">{r.description}</td>
              {rows.some(row => row.badge) && (
                <td className="px-3 py-2">
                  {r.badge && <span className="badge-amber">{r.badge}</span>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
