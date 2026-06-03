import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface Props {
  code: string
  lang?: string
}

export default function CodeSnippet({ code, lang = 'js' }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Tokenise line-by-line so later passes don't corrupt span attributes.
  const escHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const highlightLine = (line: string): string => {
    // Comments win immediately — escape and colour the whole line tail
    const commentIdx = line.search(/\/\//)
    if (commentIdx !== -1) {
      const before = line.slice(0, commentIdx)
      const comment = line.slice(commentIdx)
      return highlightLine(before) + `<span class="text-gray-500">${escHtml(comment)}</span>`
    }
    // Result lines (→) colour the whole line
    if (/→/.test(line)) return `<span class="text-emerald-400">${escHtml(line)}</span>`

    // Tokenise by quoted strings first so inner replacements don't touch them
    const parts: string[] = []
    const strPattern = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g
    let last = 0, m: RegExpExecArray | null
    while ((m = strPattern.exec(line)) !== null) {
      parts.push(line.slice(last, m.index))   // non-string segment
      parts.push('\x00STRING\x00' + m[0])      // string token (prefixed)
      last = m.index + m[0].length
    }
    parts.push(line.slice(last))

    const processCode = (seg: string) =>
      escHtml(seg)
        .replace(/\b(const|let|var|import|from|export|default|return|function|if|else|true|false|null|undefined|type|interface)\b/g,
          '<span class="text-purple-400">$1</span>')
        .replace(/\b(require|hsn)\b/g, '<span class="text-blue-400">$1</span>')

    return parts.map(p => {
      if (p.startsWith('\x00STRING\x00')) {
        return `<span class="text-amber-300">${escHtml(p.slice('\x00STRING\x00'.length))}</span>`
      }
      return processCode(p)
    }).join('')
  }

  const highlighted = code.split('\n').map(highlightLine).join('\n')

  return (
    <div className="relative group">
      <div className="code-block">
        <div className="flex items-center justify-between mb-2 -mt-1">
          <span className="text-[10px] text-gray-600 uppercase tracking-wider font-mono">{lang}</span>
          <button
            onClick={copy}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 hover:text-gray-300 flex items-center gap-1 text-[11px]"
          >
            {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
            {copied ? 'copied' : 'copy'}
          </button>
        </div>
        <pre
          className="text-gray-300 whitespace-pre-wrap leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </div>
    </div>
  )
}
