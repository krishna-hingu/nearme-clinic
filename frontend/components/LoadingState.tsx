export function LoadingCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Loading clinics" aria-busy="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4" />
          <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
          <div className="flex gap-2 mb-4">
            <div className="h-5 bg-gray-200 rounded-full w-20" />
            <div className="h-5 bg-gray-200 rounded-full w-16" />
          </div>
          <div className="h-9 bg-gray-200 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <div className="text-5xl mb-4">🔍</div>
      <p className="text-gray-700 font-semibold text-lg">{message}</p>
      <p className="text-gray-400 text-sm mt-1">Try searching for &quot;Pune&quot; or &quot;Dental&quot; to see available clinics.</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-red-100">
      <div className="text-5xl mb-4">⚠️</div>
      <p className="text-red-600 font-semibold mb-2">Something went wrong</p>
      <p className="text-gray-500 text-sm mb-4 max-w-md mx-auto">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary text-sm">
          Try Again
        </button>
      )}
    </div>
  );
}
