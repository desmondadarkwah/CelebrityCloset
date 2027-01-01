import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck, Truck, RotateCcw, Lock } from 'lucide-react';
import { getProducts } from '@/lib/products';
import { getBrands } from '@/lib/brands';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/product/ProductGridSkeleton';
import { Price } from '@/components/locale/Price';

const CATEGORIES = [
  { label: 'Men', href: '/shop/men', image: '/images/home/men.jpg', note: 'Outerwear, tracksuits, sneakers' },
  { label: 'Women', href: '/shop/women', image: '/images/home/women.jpg', note: 'Clothing, bags, footwear' },
  { label: 'Fragrance', href: '/shop/fragrance', image: '/images/home/fragrance.jpg', note: 'For him, for her, unisex' },
  { label: 'Gift sets', href: '/shop/gift-sets', image: '/images/home/gift-sets.jpg', note: 'Boxed and ready to give' },
];

const TRUST = [
  { icon: ShieldCheck, title: 'Checked by hand', text: 'Every item inspected before it ships' },
  { icon: Truck, title: 'Tracked UK delivery', text: 'Fast dispatch, tracked to your door' },
  { icon: RotateCcw, title: '14-day returns', text: 'Not right? Send it back' },
  { icon: Lock, title: 'Secure checkout', text: 'Card, Apple Pay and Google Pay' },
];

const sectionHead = 'flex items-end justify-between gap-4';
const viewAll = 'group inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline';

// ---------- Hero collage: the two newest products ----------
async function HeroCollage() {
  const { data } = await getProducts({ limit: 4, sort: 'newest' });
  const withImages = data.filter((p) => p.images[0]);
  const [main, second] = withImages;

  if (!main) return <div className="aspect-[4/5] w-full bg-surface" />;

  return (
    <div className="relative">
      <Link href={`/products/${main.slug}`} className="relative ml-auto block aspect-[4/5] w-[82%] overflow-hidden bg-surface">
        <Image
          src={main.images[0].url}
          alt={main.images[0].alt ?? main.title}
          fill
          priority
          sizes="(min-width: 1024px) 40vw, 80vw"
          className="object-cover"
        />
      </Link>

      {second && (
        <Link
          href={`/products/${second.slug}`}
          className="absolute bottom-10 left-0 block aspect-square w-[44%] overflow-hidden border-[6px] border-paper bg-surface shadow-xl"
        >
          <Image src={second.images[0].url} alt={second.images[0].alt ?? second.title} fill sizes="(min-width: 1024px) 20vw, 40vw" className="object-cover" />
        </Link>
      )}

      {/* Floating "just in" card */}
      <Link
        href={`/products/${main.slug}`}
        className="absolute right-3 top-3 max-w-[60%] bg-paper/95 px-4 py-3 text-xs shadow-lg backdrop-blur transition-transform hover:-translate-y-0.5"
      >
        <span className="block uppercase tracking-[0.18em] text-muted">Just in</span>
        <span className="mt-1 block truncate text-sm">{main.title}</span>
        <span className="block font-medium"><Price pence={main.priceFrom} /></span>
      </Link>
    </div>
  );
}

// ---------- Slim scrolling brand ticker ----------
async function BrandMarquee() {
  const brands = await getBrands();
  if (brands.length < 2) return null;

  // Repeat until there are enough names to fill the screen, then double it for a seamless loop
  let base = [...brands];
  while (base.length < 14) base = [...base, ...brands];
  const loop = [...base, ...base];

  return (
    <section aria-label="Our brands" className="overflow-hidden border-y border-line bg-surface py-2.5">
      <style>{`
        @keyframes cc-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .cc-marquee { animation: cc-marquee 60s linear infinite; }
        .cc-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .cc-marquee { animation: none; } }
      `}</style>
      <div className="cc-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {loop.map((b, i) => {
          const duplicate = i >= base.length;
          return (
            <span key={`${b._id}-${i}`} className="flex items-center gap-8">
              <Link
                href={`/shop?brand=${b.slug}`}
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
                className="text-[11px] uppercase tracking-[0.25em] text-muted transition-colors hover:text-ink"
              >
                {b.name}
              </Link>
              <span aria-hidden className="text-[8px] text-line">●</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

// ---------- New in: 8 products ----------
async function NewIn() {
  const { data: products } = await getProducts({ limit: 8, sort: 'newest' });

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

// ---------- On sale: only shown when something is reduced ----------
async function OnSale() {
  const { data: products } = await getProducts({ onSale: 'true', limit: 4 });
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <div className={sectionHead}>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-sale">Reduced</p>
          <h2 className="mt-2 font-display text-4xl md:text-5xl">On sale now</h2>
        </div>
        <Link href="/shop/sale" className={viewAll}>
          Shop the sale <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-16">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted">New season · Shipped from the UK</p>
          <h1 className="mt-5 font-display text-[3.4rem] leading-[0.95] md:text-8xl">
            Wear the
            <br />
            <span className="italic text-accent">statement.</span>
          </h1>
          <p className="mt-6 max-w-md text-muted md:text-lg">
            Designer outerwear, sneakers, fragrance and gift sets. Hand-checked and sent from the UK.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop/new-in" className="group inline-flex items-center gap-2 bg-accent px-7 py-4 text-sm text-white transition-opacity hover:opacity-90">
              Shop new in <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/shop/gift-sets" className="border border-ink px-7 py-4 text-sm transition-colors hover:bg-ink hover:text-paper">
              Explore gift sets
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 text-xs">
            <div>
              <dt className="text-muted">Checked</dt>
              <dd className="mt-1 font-medium">By hand</dd>
            </div>
            <div>
              <dt className="text-muted">Returns</dt>
              <dd className="mt-1 font-medium">14 days</dd>
            </div>
            <div>
              <dt className="text-muted">Delivery</dt>
              <dd className="mt-1 font-medium">Tracked</dd>
            </div>
          </dl>
        </div>

        <Suspense fallback={<div className="aspect-[4/5] w-full animate-pulse bg-line" />}>
          <HeroCollage />
        </Suspense>
      </section>

      {/* 2. Slim brand ticker (delete this block to remove it) */}
      <Suspense fallback={<div className="h-[38px] border-y border-line bg-surface" />}>
        <BrandMarquee />
      </Suspense>

      {/* 3. Shop by category */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
        <div className={sectionHead}>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Explore</p>
            <h2 className="mt-2 font-display text-4xl md:text-5xl">Shop by category</h2>
          </div>
          <Link href="/shop" className={viewAll}>
            Shop all <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.href} href={c.href} className="group relative block aspect-[4/5] overflow-hidden bg-surface">
              <Image
                src={c.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink/75 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-paper md:p-6">
                <div>
                  <p className="font-display text-3xl md:text-4xl">{c.label}</p>
                  <p className="mt-1 hidden text-xs text-paper/80 md:block">{c.note}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. New in */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-8">
        <div className={sectionHead}>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Just landed</p>
            <h2 className="mt-2 font-display text-4xl md:text-5xl">New in</h2>
          </div>
          <Link href="/shop/new-in" className={viewAll}>
            View all <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <NewIn />
        </Suspense>
      </section>

      {/* 5. On sale (only if something is reduced) */}
      <Suspense fallback={null}>
        <OnSale />
      </Suspense>

      {/* 6. Trust band */}
      <section className="mt-8 bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:px-8 md:py-20 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-paper/60">Our promise</p>
            <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">
              Every piece checked by hand before it reaches you.
            </h2>
            <Link href="/authenticity" className="group mt-6 inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
              How we check every item <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="grid gap-px bg-paper/15 sm:grid-cols-2">
            {TRUST.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4 bg-ink p-6">
                <Icon size={22} strokeWidth={1.5} className="shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-1 text-sm text-paper/70">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}