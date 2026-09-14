export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-[var(--surface-tertiary)] rounded-lg ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-xl overflow-hidden">
      <SkeletonBlock className="h-48 rounded-none" />
      <div className="p-5 space-y-3">
        <SkeletonBlock className="h-5 w-3/4" />
        <SkeletonBlock className="h-4 w-1/2" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-4 w-20" />
          <SkeletonBlock className="h-4 w-24" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <SkeletonBlock className="h-10 flex-1" />
          <SkeletonBlock className="h-10 w-24" />
          <SkeletonBlock className="h-10 w-20" />
        </div>
      ))}
    </div>
  );
}
