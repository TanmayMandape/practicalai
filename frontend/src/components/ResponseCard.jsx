import { useState } from 'react'

export default function ResponseCard({ response }) {
  const { answer, realworld, code, why, next } = response

  return (
    <div
      className="rounded-xl border border-[#2d2d2d] bg-[#1a1d27] overflow-hidden"
      style={{ animation: 'fadeIn 0.35s ease-out forwards' }}
    >
      {/* Section 1 — The Answer */}
      <Section
        borderColor="#4a9eff"
        labelColor="#4a9eff"
        label="FROM YOUR NOTES"
        title="The Answer"
      >
        <p className="text-[#e0e0e0] text-[14px] leading-relaxed whitespace-pre-wrap">
          {answer}
        </p>
      </Section>

      <SectionDivider />

      {/* Section 2 — Real World */}
      <Section
        borderColor="#22c55e"
        labelColor="#22c55e"
        label="REAL WORLD"
        title="In Real Life"
      >
        <p className="text-[#e0e0e0] text-[14px] leading-relaxed whitespace-pre-wrap">
          {realworld}
        </p>
      </Section>

      <SectionDivider />

      {/* Section 3 — Code */}
      <Section
        borderColor="#f59e0b"
        labelColor="#f59e0b"
        label="CODE EXAMPLE"
        title="See It In Code"
      >
        <CodeBlock code={code} />
      </Section>

      <SectionDivider />

      {/* Section 4 — Why This Matters */}
      <Section
        borderColor="#a855f7"
        labelColor="#a855f7"
        label="WHY LEARN THIS"
        title="Why This Matters"
      >
        <p className="text-[#e0e0e0] text-[14px] leading-relaxed whitespace-pre-wrap">
          {why}
        </p>
      </Section>

      <SectionDivider />

      {/* Section 5 — Learn Next */}
      <Section
        borderColor="#ec4899"
        labelColor="#ec4899"
        label="LEARN NEXT"
        title="Learn Next"
      >
        <p className="text-[#e0e0e0] text-[14px] leading-relaxed whitespace-pre-wrap">
          {next}
        </p>
      </Section>
    </div>
  )
}

/* ── Reusable section wrapper ── */
function Section({ borderColor, labelColor, label, title, children }) {
  return (
    <div
      className="px-6 py-5"
      style={{ borderLeft: `3px solid ${borderColor}` }}
    >
      {/* Label */}
      <span
        className="text-[10px] font-semibold tracking-[0.12em] uppercase"
        style={{ color: labelColor }}
      >
        {label}
      </span>
      {/* Title */}
      <h4 className="text-white font-semibold text-[13px] mt-1 mb-3">
        {title}
      </h4>
      {children}
    </div>
  )
}

function SectionDivider() {
  return <div className="border-t border-[#2d2d2d]" />
}

/* ── Code block with copy button ── */
function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="relative rounded-lg overflow-hidden border border-[#2d2d2d]">
      {/* Copy button */}
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 z-10 flex items-center gap-1.5
          px-2.5 py-1 rounded-md text-[11px] font-medium
          bg-[#1a1d27] border border-[#2d2d2d]
          text-[#888888] hover:text-white hover:border-[#4a9eff]/50
          transition-colors duration-150"
      >
        {copied ? (
          <>
            <svg className="w-3 h-3 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            <span className="text-[#22c55e]">Copied</span>
          </>
        ) : (
          <>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
            </svg>
            Copy
          </>
        )}
      </button>

      {/* Code content */}
      <pre
        className="overflow-x-auto text-[13px] leading-relaxed p-4 pt-5 pr-20 m-0"
        style={{
          background: '#0d1117',
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Courier New', monospace",
          color: '#e0e0e0',
        }}
      >
        <code>{colorizeCode(code)}</code>
      </pre>
    </div>
  )
}

/* ── Lightweight syntax colorizer (no deps) ── */
function colorizeCode(code) {
  if (!code) return null

  const lines = code.split('\n')

  return lines.map((line, i) => (
    <span key={i}>
      {tokenizeLine(line)}
      {i < lines.length - 1 ? '\n' : ''}
    </span>
  ))
}

function tokenizeLine(line) {
  // Full-line comment
  const trimmed = line.trimStart()
  if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
    return <span style={{ color: '#6272a4' }}>{line}</span>
  }

  // Tokenize inline
  const tokens = []
  const regex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/.*|#.*|\b(?:def|class|return|import|from|if|else|elif|for|while|in|not|and|or|is|True|False|None|try|except|finally|with|as|pass|break|continue|raise|yield|lambda|async|await|const|let|var|function|=>|new|typeof|instanceof|this|self|print|range)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\())/g

  let last = 0
  let match

  while ((match = regex.exec(line)) !== null) {
    // Plain text before match
    if (match.index > last) {
      tokens.push(
        <span key={last}>{line.slice(last, match.index)}</span>
      )
    }

    const tok = match[0]
    let color = '#e0e0e0'

    if (
      tok === 'def' || tok === 'class' || tok === 'return' || tok === 'import' ||
      tok === 'from' || tok === 'if' || tok === 'else' || tok === 'elif' ||
      tok === 'for' || tok === 'while' || tok === 'in' || tok === 'not' ||
      tok === 'and' || tok === 'or' || tok === 'is' || tok === 'try' ||
      tok === 'except' || tok === 'finally' || tok === 'with' || tok === 'as' ||
      tok === 'pass' || tok === 'break' || tok === 'continue' || tok === 'raise' ||
      tok === 'yield' || tok === 'lambda' || tok === 'async' || tok === 'await' ||
      tok === 'const' || tok === 'let' || tok === 'var' || tok === 'function' ||
      tok === '=>' || tok === 'new' || tok === 'typeof' || tok === 'instanceof' ||
      tok === 'this' || tok === 'self'
    ) {
      color = '#ff79c6' // keyword — pink
    } else if (tok === 'True' || tok === 'False' || tok === 'None') {
      color = '#bd93f9' // literal — purple
    } else if ((tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`'))) {
      color = '#f1fa8c' // string — yellow
    } else if (tok.startsWith('#') || tok.startsWith('//')) {
      color = '#6272a4' // comment — muted blue
    } else if (/^\d/.test(tok)) {
      color = '#bd93f9' // number — purple
    } else if (/^[A-Za-z_][A-Za-z0-9_]*\($/.test(tok + '(') || tok.endsWith('(')) {
      color = '#50fa7b' // function call — green
    }

    tokens.push(
      <span key={match.index} style={{ color }}>{tok}</span>
    )

    last = match.index + tok.length
  }

  // Remaining plain text
  if (last < line.length) {
    tokens.push(<span key={last}>{line.slice(last)}</span>)
  }

  return tokens
}
