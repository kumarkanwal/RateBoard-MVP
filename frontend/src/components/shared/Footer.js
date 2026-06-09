import { BROKER, FOOTER } from '@/data/config';

/**
 * Shared footer for the client rate board and admin panel.
 *
 * Shows the indicative-rates disclaimer (EN + UR), a "confirm before deal"
 * call-to-action with the broker phone, and "Powered by Innoventix360".
 *
 * Props:
 *   broker {object|null} – live broker data; phone falls back to config.js
 */
export default function Footer({ broker = null }) {
  const phone = broker?.phone ?? BROKER.phone;
  const confirmNote = FOOTER.confirmNote.replace('{phone}', phone);

  return (
    <footer className="bg-bg w-full px-4 pt-[16px] pb-[34px] text-center mt-auto">

      {/* Disclaimer */}
      <p className="text-[11.5px] text-muted leading-[1.6] font-medium max-w-[320px] mx-auto">
        {FOOTER.disclaimer}{' '}
        <span dir="rtl" className="font-ur text-[12px]">{FOOTER.disclaimerUr}</span>
      </p>

      {/* Confirm-before-deal note */}
      <p className="text-[11px] text-muted/75 mt-[8px]">
        {confirmNote}
      </p>

      {/* Innoventix360 attribution */}
      <div className="mt-[16px] pt-[14px] border-t border-border flex flex-col gap-[3px]">
        <p className="text-[11px] text-muted">
          {FOOTER.poweredBy}{' '}
          <a
            href={FOOTER.brandUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-green hover:underline"
          >
            {FOOTER.brand}
          </a>
        </p>
      </div>
    </footer>
  );
}
