import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Truck, RotateCcw, Lock } from 'lucide-react';
import { getProducts } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';

const CATEGORY_TILES = [
  { label: 'Men', href: '/shop/men', note: 'Tracksuits, outerwear, sneakers' },
  { label: 'Women', href: '/shop/women', note: 'Clothing, bags, footwear' },
  { label: 'Fragrance', href: '/shop/fragrance', note: 'Designer scents' },
  { label: 'Gift sets', href: '/shop/gift-sets', note: 'Boxed and ready to give' },
];

const TRUST_POINTS = [
  { icon: ShieldCheck, title: 'Authenticity guaranteed', text: 'Every item checked before it ships' },
  { icon: Truck, title: 'Fast UK delivery', text: '1–3 working days, tracked' },
  { icon: RotateCcw, title: '14-day returns', text: 'Changed your mind? Send it back' },
  { icon: Lock, title: 'Secure checkout', text: 'Card, Apple Pay and Google Pay' },
];

// Hero photo: the newest product's first image
async function HeroImage() {
  const { data } = await getProducts({ limit: 1, sort: 'newest' });
  const image = data[0]?.images[0];

  if (!image) return <div className="h-full w-full bg-line" />;

  return (
    <Image
      src={image.url}
      alt={image.alt ?? data[0].title}
      fill
      priority
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="object-cover"
    />
  );
}

async function NewIn() {
  const { data: products } = await getProducts({ limit: 4, sort: 'newest' });

  if (products.length === 0) {
    return <p className="mt-8 text-muted">New pieces are on the way.</p>;
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-8 lg:grid-cols-2 lg:py-20">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">New season · Shipped from the UK</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] md:text-7xl">
            Authentic designer pieces, without the wait.
          </h1>
          <p className="mt-6 max-w-md text-muted">
            Branded clothing, sneakers, fragrances and gift sets, sourced in the UK and delivered to
            your door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop/new-in" className="bg-accent px-7 py-4 text-sm text-white transition-opacity hover:opacity-90">
              Shop new in
            </Link>
            <Link href="/shop/gift-sets" className="border border-ink px-7 py-4 text-sm transition-colors hover:bg-ink hover:text-paper">
              Gift sets
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden bg-surface lg:aspect-[5/6]">
          <Suspense fallback={<div className="h-full w-full animate-pulse bg-line" />}>
            <HeroImage />
          </Suspense>
        </div>
      </section>

      {/* 2. Category tiles */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CATEGORY_TILES.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className="group flex aspect-[4/3] flex-col justify-between border border-line bg-surface p-5 transition-colors hover:border-ink md:p-6"
            >
              <ArrowRight size={18} strokeWidth={1.5} className="self-end transition-transform group-hover:translate-x-1" />
              <div>
                <p className="font-display text-2xl md:text-3xl">{tile.label}</p>
                <p className="mt-1 text-xs text-muted md:text-sm">{tile.note}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New in */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl md:text-4xl">New in</h2>
          <Link href="/shop/new-in" className="text-sm underline underline-offset-4 hover:text-muted">
            View all
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <NewIn />
        </Suspense>
      </section>

      {/* 4. Trust strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-8 border-y border-line py-10 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon size={22} strokeWidth={1.5} className="shrink-0" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}