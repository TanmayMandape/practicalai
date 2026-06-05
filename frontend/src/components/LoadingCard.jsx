export default function LoadingCard() {
  return (
    <div className="rounded-xl border border-[#2d2d2d] bg-[#1a1d27] overflow-hidden">
      {/* Section 1 skeleton */}
      <SkeletonSection borderColor="#4a9eff" labelColor="#4a9eff" label="FROM YOUR NOTES" lines={3} />
      <div className="border-t border-[#2d2d2d]" />

      {/* Section 2 skeleton */}
      <SkeletonSection borderColor="#22c55e" labelColor="#22c55e" label="REAL WORLD" lines={2} />
      <div className="border-t border-[#2d2d2d]" />

      {/* Section 3 skeleton — code block */}
      <SkeletonSection borderColor="#f59e0b" labelColor="#f59e0b" label="CODE EXAMPLE" lines={4} isCode />
      <div className="border-t border-[#2d2d2d]" />

      {/* Section 4 skeleton */}
      <SkeletonSection borderColor="#a855f7" labelColor="#a855f7" label="WHY LEARN THIS" lines={2} />
      <div className="border-t border-[#2d2d2d]" />

      {/* Section 5 skeleton */}
      <SkeletonSection borderColor="#ec4899" labelColor="#ec4899" label="LEARN NEXT" lines={3} />
    </div>
  )
}

function SkeletonSection({ borderColor, labelColor, label, lines, isCode = false }) {
  return (
    <div
      className="px-6 py-5"
      style={{ borderLeft: `3px solid ${borderColor}` }}
    >
      {/* Label pill */}
      <div
        className="inline-block h-[10px] w-24 rounded skeleton mb-3"
        style={{ opacity: 0.6 }}
      />

      {/* Title line */}
      <div className="h-[13px] w-32 rounded skeleton mb-4" />

      {/* Content lines */}
      {isCode ? (
        <div
          className="rounded-lg p-4"
          style={{ background: '#0d1117' }}
        >
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className="h-[12px] rounded skeleton mb-2"
              style={{ width: `${65 + Math.sin(i * 1.7) * 25}%` }}
            />
          ))}
        </div>
      ) : (
        Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className="h-[13px] rounded skeleton mb-2"
            style={{ width: i === lines - 1 ? '60%' : '100%' }}
          />
        ))
      )}
    </div>
  )
}
