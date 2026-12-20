export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">New season</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">Celebrity Closet</h1>
      <p className="mt-4 max-w-md text-muted">
        Authentic branded clothing, sneakers, fragrances and gift sets. Shipped from the UK.
      </p>

      <div className="mt-8 flex gap-3">
        <button className="bg-accent px-6 py-3 text-sm text-white">Shop new in</button>
        <button className="border border-ink px-6 py-3 text-sm">Gift sets</button>
      </div>

      <div className="mt-16 grid max-w-xs gap-1 border border-line bg-surface p-5">
        <p className="text-xs text-muted">Nike</p>
        <p className="font-medium">Tech Fleece Set</p>
        <p className="text-sm">
          <span className="text-sale">£120.00</span>{' '}
          <span className="text-muted line-through">£150.00</span>
        </p>
      </div>
    </main>
  );
}