export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] bg-line" />
          <div className="mt-3 h-3 w-1/3 bg-line" />
          <div className="mt-2 h-3 w-2/3 bg-line" />
          <div className="mt-2 h-3 w-1/4 bg-line" />
        </div>
      ))}
    </div>
  );
}