import { BROKER, UI } from '@/data/config';
import { buildWhatsAppUrl } from '@/lib/utils';

/**
 * Shared header used on the client rate board and admin panel.
 *
 * Props:
 *   broker       {object|null} – live broker data from API; falls back to config.js
 *   showContacts {boolean}     – show phone / WhatsApp / email / address pills (client side)
 *   adminBadge   {boolean}     – show "Admin Panel" badge (admin side)
 */
export default function Header({ broker = null, showContacts = false, adminBadge = false }) {
  // Prefer live API data; fall back to config constants
  const name     = broker?.name      ?? BROKER.name;
  const nameUr   = broker?.name_ur   ?? BROKER.nameUr;
  const tagline  = broker?.tagline   ?? BROKER.tagline;
  const phone    = broker?.phone     ?? BROKER.phone;
  const whatsapp = broker?.whatsapp  ?? BROKER.whatsapp;
  const email    = broker?.email     ?? BROKER.email;
  const address  = broker?.address   ?? BROKER.address;
  const initials = broker?.name
    ? broker.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : BROKER.initials;

  const waUrl = buildWhatsAppUrl(whatsapp, null, UI.whatsappMessage);

  return (
    <header className="bg-green w-full">
      <div className="px-4 pt-[16px] pb-[14px]">

        {/* Row 1: logo square + EN name + tagline  ·  Urdu name */}
        <div className="flex items-center gap-[13px]">
          <div
            className="w-[52px] h-[52px] rounded-[14px] flex items-center justify-center
                       flex-shrink-0 text-[22px] font-extrabold text-gold tracking-[-0.02em]
                       bg-white/[0.12] border-[1.5px] border-white/[0.28]"
          >
            {initials}
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-white text-[21px] font-extrabold leading-[1.05] tracking-[-0.02em] truncate">
              {name}
            </div>
            <div className="text-white/[0.78] text-[12.5px] mt-[3px] font-medium truncate">
              {tagline}
            </div>
          </div>

          <div className="font-ur text-gold text-[16px] leading-[1.9] flex-none pt-[2px] text-right">
            {nameUr}
          </div>
        </div>

        {/* Row 2: contact pills (client) */}
        {showContacts && (
          <div className="flex flex-wrap gap-[8px] mt-[14px]">
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="inline-flex items-center gap-[8px] bg-gold text-green-dark
                           font-extrabold text-[15px] px-[14px] py-[9px] rounded-[11px]
                           hover:bg-gold-dark transition-colors min-h-[44px]"
                aria-label={`Call ${phone}`}
              >
                <PhoneIcon />
                {phone}
              </a>
            )}

            {whatsapp && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-[7px] bg-[#25D366] text-[#06351c]
                           font-extrabold text-[14px] px-[13px] py-[9px] rounded-[11px]
                           hover:brightness-95 transition-all min-h-[44px]"
                aria-label="Chat on WhatsApp"
              >
                <WhatsAppGlyph />
                {UI.contactWhatsApp}
              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-[7px] bg-white/[0.12] text-white
                           border border-white/[0.16] font-semibold text-[13px]
                           px-[13px] py-[9px] rounded-[11px] max-w-full overflow-hidden
                           hover:bg-white/[0.18] transition-colors min-h-[44px]"
                aria-label={`Email ${email}`}
              >
                <MailIcon />
                <span className="truncate">{email}</span>
              </a>
            )}

            {address && (
              <span
                className="inline-flex items-center gap-[7px] bg-white/[0.12] text-white
                           border border-white/[0.16] font-semibold text-[13px]
                           px-[13px] py-[9px] rounded-[11px]"
              >
                <PinIcon />
                {address}
              </span>
            )}
          </div>
        )}

        {/* Row 2: admin badge */}
        {adminBadge && (
          <div
            className="inline-flex items-center gap-[5px] mt-[8px]
                       bg-gold text-green-dark text-[10px] font-bold
                       uppercase tracking-[0.6px] px-[9px] py-[3px] rounded-full"
          >
            <LockIcon />
            Admin Panel
          </div>
        )}
      </div>
    </header>
  );
}

function PhoneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6
               A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6
               a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6
               a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function WhatsAppGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
