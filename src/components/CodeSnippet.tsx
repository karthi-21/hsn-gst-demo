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

  // Simple syntax highlight for JS
  const highlighted = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/(\/\/.*)/g, '<span class="text-gray-500">$1</span>')
    .replace(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, '<span class="text-amber-300">$1</span>')
    .replace(/\b(const|let|var|import|from|export|default|return|function|if|else|true|false|null|undefined)\b/g, '<span class="text-purple-400">$1</span>')
    .replace(/\b(require|hsn)\b/g, '<span class="text-blue-400">$1</span>')
    .replace(/→.*$/gm, (m) => `<span class="text-emerald-400">${m}</span>`)
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="text-orange-300">$1</span>')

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
