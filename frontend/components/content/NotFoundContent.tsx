import Link from 'next/link';
import Form from 'next/form';
import { Search } from 'lucide-react';

export function NotFoundContent() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center md:py-28">
      <p className="font-display text-7xl text-line md:text-8xl">404</p>
      <h1 className="mt-4 font-display text-4xl">We can't find that page</h1>
      <p className="mt-3 text-sm text-muted">
        The link may be old, or the item may have sold out and been removed. Try searching instead.
      </p>

      <Form action="/search" className="mx-auto mt-8 flex max-w-sm border border-ink">
        <label htmlFor="nf-search" className="sr-only">Search products</label>
        <input
          id="nf-search"
          name="q"
          type="search"
          placeholder="Search brands or products"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
        />
        <button type="submit" aria-label="Search" className="flex items-center bg-ink px-4 text-paper">
          <Search size={16} />
        </button>
      </Form>

      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
        <Link href="/shop/new-in" className="underline underline-offset-4 hover:text-muted">New in</Link>
        <Link href="/shop" className="underline underline-offset-4 hover:text-muted">Shop all</Link>
        <Link href="/contact" className="underline underline-offset-4 hover:text-muted">Contact us</Link>
      </div>
    </div>
  );
}