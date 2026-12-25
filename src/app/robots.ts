import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Halaman privat tidak didaftar di sini: crawler harus bisa membaca noindex-nya.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
