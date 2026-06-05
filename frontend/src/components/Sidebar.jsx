import { useRef, useState } from 'react'
import UploadZone from './UploadZone.jsx'

export default function Sidebar({
  pdfStats,
  uploadLoading,
  uploadError,
  onUpload,
  history,
  activeItem,
  onHistoryClick,
  onClearHistory,
}) {
  return (
    <aside className="w-[260px] min-w-[260px] h-screen flex flex-col bg-[#1a1d27] border-r border-[#2d2d2d] overflow-hidden">
      {/* Brand */}
      <div className="px-5 pt-6 pb-4 flex-shrink-0">
        <h1 className="text-white font-bold text-[18px] leading-tight tracking-tight">
          PracticalAI
        </h1>
        <p className="text-[#888888] text-[12px] mt-0.5">Theory meets Practice</p>
      </div>

      <Divider />

      {/* Upload section */}
      <div className="px-5 pt-4 flex-shrink-0">
        <Label>Upload Notes</Label>
        <UploadZone
          onUpload={onUpload}
          loading={uploadLoading}
          pdfStats={pdfStats}
        />
        {uploadError && (
          <p className="mt-2 text-red-400 text-[11px] leading-tight">{uploadError}</p>
        )}
      </div>

      {/* Stats cards */}
      {pdfStats && (
        <div className="px-5 pt-4 flex-shrink-0">
          <div className="grid grid-cols-3 gap-2">
            <StatCard value={pdfStats.pages} label="Pages" />
            <StatCard value={pdfStats.chunks} label="Chunks" />
            <StatCard value="✓" label="Ready" accent="#22c55e" />
          </div>
        </div>
      )}

      <Divider className="mt-4" />

      {/* History */}
      <div className="px-5 pt-3 flex-shrink-0">
        <Label>History</Label>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-2 min-h-0">
        {history.length === 0 ? (
          <p className="text-[#888888] text-[11px] mt-1 leading-relaxed">
            Questions you ask will appear here.
          </p>
        ) : (
          <ul className="space-y-1 mt-1">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onHistoryClick(item)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-[12px] leading-snug transition-colors duration-150 truncate
                    ${activeItem?.id === item.id
                      ? 'bg-[#4a9eff]/15 text-[#4a9eff]'
                      : 'text-[#888888] hover:bg-[#252838] hover:text-white'
                    }`}
                  title={item.question}
                >
                  {item.question}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Clear history */}
      {history.length > 0 && (
        <div className="px-5 pb-5 flex-shrink-0">
          <Divider className="mb-3" />
          <button
            onClick={onClearHistory}
            className="w-full py-2 rounded-lg border border-[#2d2d2d] text-[#888888] text-[12px] hover:border-red-500/50 hover:text-red-400 transition-colors duration-150"
          >
            Clear History
          </button>
        </div>
      )}
    </aside>
  )
}

function Divider({ className = '' }) {
  return <hr className={`border-t border-[#2d2d2d] ${className}`} />
}

function Label({ children }) {
  return (
    <p className="text-[#888888] text-[11px] font-semibold uppercase tracking-widest mb-2">
      {children}
    </p>
  )
}

function StatCard({ value, label, accent = '#4a9eff' }) {
  return (
    <div className="bg-[#0f1117] border border-[#2d2d2d] rounded-lg p-2 text-center">
      <div className="font-bold text-[20px] leading-tight" style={{ color: accent }}>
        {value}
      </div>
      <div className="text-[10px] text-[#888888] mt-0.5 uppercase tracking-wide">
        {label}
      </div>
    </div>
  )
}
