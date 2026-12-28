import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Private or pointless for Google
        disallow: ['/admin', '/account', '/checkout', '/search', '/wishlist', '/newsletter', '/track-order?'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}