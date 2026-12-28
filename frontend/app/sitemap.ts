import type { MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';
import { apiGet } from '@/lib/api';
import { SITE_URL } from '@/lib/site';

type CategoryNode = { slug: string; children?: CategoryNode[] };

const STATIC_PAGES = [
  '', '/shop', '/shop/new-in', '/shop/sale', '/track-order',
  '/about', '/authenticity', '/contact',
  '/help/shipping', '/help/returns', '/help/size-guide', '/help/faq',
  '/legal/privacy', '/legal/terms', '/legal/cookies',
];

// "men" → "men", "men/footwear", ... for every category in the tree
function categoryPaths(nodes: CategoryNode[], parent = ''): string[] {
  return nodes.flatMap((n) => {
    const path = parent ? `${parent}/${n.slug}` : n.slug;
    return [path, ...categoryPaths(n.children ?? [], path)];
  });
}

// Every published product slug and category path (cached for an hour)
async function getSitemapData() {
  'use cache';
  cacheLife('hours');

  const slugs: string[] = [];
  try {
    for (let page = 1; page <= 50; page++) {
      const res = await apiGet<{ slug: string }[]>(`/products?limit=60&page=${page}`);
      slugs.push(...res.data.map((p) => p.slug));
      if (!res.pagination || page >= res.pagination.totalPages) break;
    }
  } catch {
    /* backend down: still return the info pages */
  }

  let categories: string[] = [];
  try {
    categories = categoryPaths((await apiGet<CategoryNode[]>('/categories')).data);
  } catch {
    /* ignore */
  }

  return { slugs, categories };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { slugs, categories } = await getSitemapData();

  return [
    ...STATIC_PAGES.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.5 })),
    ...categories.map((c) => ({ url: `${SITE_URL}/shop/${c}`, changeFrequency: 'daily' as const, priority: 0.7 })),
    ...slugs.map((s) => ({ url: `${SITE_URL}/products/${s}`, changeFrequency: 'daily' as const, priority: 0.8 })),
  ];
}