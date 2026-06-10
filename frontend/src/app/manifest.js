import { APP } from '@/data/config';

/**
 * Web app manifest (Next.js serves this at /manifest.webmanifest).
 * Makes the rate board installable ("Add to Home Screen").
 */
export default function manifest() {
  return {
    name:             APP.name,
    short_name:       APP.shortName,
    description:      APP.description,
    start_url:        '/',
    display:          'standalone',
    orientation:      'portrait',
    background_color: APP.backgroundColor,
    theme_color:      APP.themeColor,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}
