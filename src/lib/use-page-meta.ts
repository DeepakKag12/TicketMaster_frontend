import { useEffect } from 'react';

interface PageMetaOptions {
  title: string;
  description?: string;
  image?: string;
}

function upsertMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Updates document title and Open Graph / description meta tags per route.
 */
export function usePageMeta({ title, description, image }: PageMetaOptions) {
  useEffect(() => {
    document.title = `${title} | ShowTime`;
    upsertMetaTag('property', 'og:title', `${title} | ShowTime`);
    if (description) {
      upsertMetaTag('name', 'description', description);
      upsertMetaTag('property', 'og:description', description);
    }
    if (image) {
      upsertMetaTag('property', 'og:image', image);
    }
  }, [title, description, image]);
}
