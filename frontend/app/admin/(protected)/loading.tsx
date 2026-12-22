// Shown instantly while any admin page loads (Next.js uses this file automatically)
export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse">
      <div className="h-10 w-48 bg-line" />
      <div className="mt-8 h-12 w-full max-w-md bg-line" />
      <div className="mt-6 space-y-3">
        <div className="h-16 bg-line" />
        <div className="h-16 bg-line" />
        <div className="h-16 bg-line" />
      </div>
    </div>
  );
}