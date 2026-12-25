import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

const PUBLIC_PATHS = ['', '/help-center', '/register', '/register/counselor', '/register/listener', '/login'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
