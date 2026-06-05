export default function ErrorCard({ message }) {
  return (
    <div
      className="rounded-xl border border-red-500/40 bg-red-500/5 px-6 py-5"
      style={{ animation: 'fadeIn 0.3s ease-out forwards' }}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center mt-0.5">
          <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>

        <div>
          <p className="text-red-400 font-semibold text-[13px] mb-1">Something went wrong</p>
          <p className="text-red-300/80 text-[13px] leading-relaxed">{message}</p>
          <p className="text-[#888888] text-[11px] mt-2">
            Make sure the backend is running at{' '}
            <code className="text-[#888888] bg-[#1a1d27] px-1.5 py-0.5 rounded text-[11px]">
              http://localhost:8000
            </code>
          </p>
        </div>
      </div>
    </div>
  )
}
