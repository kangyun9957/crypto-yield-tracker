export function Loading() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-crypto-primary border-t-transparent"></div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center space-x-4 p-4 bg-crypto-card rounded-lg">
          <div className="shimmer w-8 h-8 rounded-full"></div>
          {Array.from({ length: cols - 1 }).map((_, j) => (
            <div key={j} className="shimmer h-4 flex-1 rounded"></div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card space-y-4">
      <div className="shimmer h-6 w-1/3 rounded"></div>
      <div className="shimmer h-10 w-1/2 rounded"></div>
      <div className="shimmer h-4 w-2/3 rounded"></div>
    </div>
  );
}
