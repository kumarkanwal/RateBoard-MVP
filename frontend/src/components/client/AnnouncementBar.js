'use client';

import { BROKER, ANNOUNCEMENT, UI } from '@/data/config';
import { buildWhatsAppUrl } from '@/lib/utils';

/**
 * Broker-controlled announcement banner shown beneath the rate list.
 * Matches the design's "All types of Kabuli Chana available" bar.
 *
 * Driven entirely by the broker record:
 *   announcement         – EN text
 *   announcement_ur      – UR text (optional)
 *   announcement_active  – when false/absent the banner is hidden
 *
 * Tapping the bar opens WhatsApp pre-filled with the announcement text.
 *
 * Props:
 *   broker {object|null}
 */
export default function AnnouncementBar({ broker }) {
  const active = broker?.announcement_active;
  const textEn = broker?.announcement?.trim();
  const textUr = broker?.announcement_ur?.trim();

  // Hidden unless the broker has turned it on AND provided text.
  if (!active || !textEn) return null;

  const whatsapp = broker?.whatsapp ?? BROKER.whatsapp;
  const waUrl = buildWhatsAppUrl(whatsapp, textEn, ANNOUNCEMENT.askMessage);

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${textEn} — ask on WhatsApp`}
      className="flex items-center gap-[12px] no-underline mt-[2px]
                 px-[15px] py-[13px] rounded-[14px] text-white
                 bg-gradient-to-r from-green to-green-dark
                 shadow-[0_6px_18px_-12px_rgba(20,40,30,0.7)]
                 hover:brightness-[1.04] transition-all"
    >
      {/* gold check tile */}
      <span className="w-[40px] h-[40px] rounded-[10px] flex-none grid place-items-center
                       bg-gold text-green-dark">
        <CheckIcon />
      </span>

      <span className="flex-1 min-w-0">
        <span className="block font-bold text-[14px] leading-[1.35]">{textEn}</span>
        {textUr && (
          <span dir="rtl" className="block font-ur text-[13.5px] text-gold leading-[1.7] mt-[1px]">
            {textUr}
          </span>
        )}
      </span>

      <span className="inline-flex items-center gap-[5px] text-[12px] font-extrabold whitespace-nowrap">
        <WhatsAppGlyph /> {UI.whatsappAsk}
      </span>
    </a>
  );
}

function CheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function WhatsAppGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#25D366" stroke="none" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884" />
    </svg>
  );
}
