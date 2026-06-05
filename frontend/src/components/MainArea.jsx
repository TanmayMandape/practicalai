import { useState, useRef, useEffect } from 'react'
import ResponseCard from './ResponseCard.jsx'
import LoadingCard from './LoadingCard.jsx'
import ErrorCard from './ErrorCard.jsx'

export default function MainArea({ pdfReady, loading, queryError, activeItem, onQuery }) {
  const [input, setInput] = useState('')
  const responseRef = useRef(null)

  // Scroll to response on update
  useEffect(() => {
    if ((activeItem || queryError) && responseRef.current) {
      responseRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [activeItem, queryError])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    onQuery(input.trim())
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <main className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <header className="flex-shrink-0 px-8 py-5 border-b border-[#2d2d2d]">
        <h2 className="text-white font-semibold text-[15px]">PracticalAI</h2>
        <p className="text-[#888888] text-[12px] mt-0.5">Ask anything from your notes</p>
      </header>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto px-8 py-6 min-h-0">
        {!pdfReady ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-5xl mb-4" role="img" aria-label="books">📚</div>
            <h3 className="text-white text-[18px] font-semibold mb-2">
              Upload your notes to get started
            </h3>
            <p className="text-[#888888] text-[13px] max-w-xs leading-relaxed">
              Get answers, real examples, code and context all at once
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full">
            {/* Loading skeleton */}
            {loading && <LoadingCard />}

            {/* Error card */}
            {!loading && queryError && (
              <div ref={responseRef}>
                <ErrorCard message={queryError} />
              </div>
            )}

            {/* Response card */}
            {!loading && activeItem && !queryError && (
              <div ref={responseRef}>
                <p className="text-[#888888] text-[12px] mb-3 font-medium truncate">
                  Q: {activeItem.question}
                </p>
                <ResponseCard response={activeItem.response} />
              </div>
            )}

            {/* Idle state after PDF is ready */}
            {!loading && !activeItem && !queryError && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="text-4xl mb-3" role="img" aria-label="lightning">⚡</div>
                <p className="text-white text-[15px] font-medium mb-1">Ready to answer</p>
                <p className="text-[#888888] text-[13px]">
                  Type a question below to explore your notes
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input bar — only shown when PDF is ready */}
      {pdfReady && (
        <div className="flex-shrink-0 px-8 py-5 border-t border-[#2d2d2d]">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a concept or question…"
              disabled={loading}
              className="flex-1 bg-[#1a1d27] border border-[#2d2d2d] rounded-xl px-4 py-3
                text-white text-[14px] placeholder-[#888888]
                focus:outline-none focus:border-[#4a9eff]/60 focus:ring-1 focus:ring-[#4a9eff]/30
                disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-[14px]
                bg-[#4a9eff] text-white
                hover:bg-[#3b8fee] active:bg-[#2d7fde]
                disabled:opacity-40 disabled:cursor-not-allowed
                transition-colors duration-150 flex-shrink-0"
            >
              {loading ? <ButtonSpinner /> : (
                <>
                  <span>Send</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </main>
  )
}

function ButtonSpinner() {
  return (
    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}
