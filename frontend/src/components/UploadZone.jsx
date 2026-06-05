import { useRef, useState } from 'react'

export default function UploadZone({ onUpload, loading, pdfStats }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type === 'application/pdf') {
      onUpload(file)
    }
  }

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onUpload(file)
  }

  return (
    <div
      onClick={() => !loading && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative rounded-lg cursor-pointer transition-all duration-200 text-center
        border-2 border-dashed px-3 py-4
        ${dragging
          ? 'border-[#4a9eff] bg-[#4a9eff]/5'
          : 'border-[#2d2d2d] hover:border-[#4a9eff]/60'
        }
        ${loading ? 'opacity-60 cursor-not-allowed' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={handleChange}
        disabled={loading}
      />

      {loading ? (
        <div className="flex flex-col items-center gap-1">
          <Spinner />
          <span className="text-[11px] text-[#888888]">Processing…</span>
        </div>
      ) : pdfStats ? (
        <div className="flex flex-col items-center gap-1">
          <svg className="w-4 h-4 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[11px] text-[#22c55e] font-medium truncate max-w-full px-1">
            {pdfStats.filename}
          </span>
          <span className="text-[10px] text-[#888888]">Click to replace</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5">
          <svg className="w-5 h-5 text-[#888888]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <span className="text-[11px] text-[#888888]">Drop PDF or click to browse</span>
        </div>
      )}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4 text-[#4a9eff]" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}
