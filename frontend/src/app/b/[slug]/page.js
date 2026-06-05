import { BROKER } from '@/data/config';
import RateBoard from '@/components/client/RateBoard';

/**
 * Public rate board page — /b/[slug]
 *
 * Server component: generates metadata from the slug.
 * RateBoard is a 'use client' component that handles all interactivity.
 *
 * Phase 2: static data from config.js only.
 * Phase 3: will fetch broker + products from the API using slug.
 */
export async function generateMetadata({ params }) {
  // Phase 3: fetch real broker name from API
  const brokerName = params.slug === BROKER.slug ? BROKER.name : params.slug;

  return {
    title: `${brokerName} — Live Commodity Rates`,
    description: `Live commodity rates from ${brokerName}. Updated daily.`,
    openGraph: {
      title:       `${brokerName} — Live Rates`,
      description: 'Real-time commodity rate board.',
      type:        'website',
    },
  };
}

export default function BoardPage({ params }) {
  return <RateBoard slug={params.slug} />;
}
