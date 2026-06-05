import { FOOTER } from '@/data/config';

/**
 * Shared footer for client rate board and admin panel.
 * "Powered by Innoventix360" — always visible.
 */
export default function Footer() {
  return (
    <footer className="bg-green-dark w-full py-[18px] px-4 text-center mt-auto">
      <p className="text-[12px] text-white/55 mb-[3px]">
        {FOOTER.poweredBy}
      </p>
      <a
        href={FOOTER.brandUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[15px] font-bold text-gold hover:underline"
      >
        {FOOTER.brand}
      </a>
    </footer>
  );
}
