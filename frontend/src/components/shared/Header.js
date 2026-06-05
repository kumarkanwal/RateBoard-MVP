import { BROKER } from '@/data/config';

/**
 * Shared header used on client rate board and admin panel.
 *
 * Props:
 *   broker     {object|null} – live broker data from API; falls back to config.js
 *   showPhone  {boolean}     – show phone link (client side)
 *   adminBadge {boolean}     – show "Admin Panel" badge (admin side)
 */
export default function Header({ broker = null, showPhone = false, adminBadge = false }) {
  // Prefer live API data; fall back to config constants
  const name     = broker?.name      ?? BROKER.name;
  const nameUr   = broker?.name_ur   ?? BROKER.nameUr;
  const tagline  = broker?.tagline   ?? BROKER.tagline;
  const phone    = broker?.phone     ?? BROKER.phone;
  const initials = broker?.name
    ? broker.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : BROKER.initials;

  return (
    <header className="bg-green w-full">
      <div className="px-4 pt-[14px] pb-[10px]">

        {/* Row 1: logo square + EN name  ·  Urdu name */}
        <div className="flex items-center justify-between">

          <div className="flex items-center gap-[10px]">
            <div
              className="w-[46px] h-[46px] rounded-[9px] flex items-center justify-center
                         flex-shrink-0 text-[19px] font-extrabold text-gold
                         bg-green-dark border border-gold/35"
            >
              {initials}
            </div>
            <div>
              <div className="text-white text-[20px] font-bold leading-tight">
                {name}
              </div>
              <div className="text-white/[0.72] text-[11px] mt-[2px]">
                {tagline}
              </div>
            </div>
          </div>

          <div className="font-ur text-gold text-[19px] leading-[1.3] text-right">
            {nameUr}
          </div>
        </div>

        {/* Row 2: phone link (client) */}
        {showPhone && phone && (
          <a
            href={`tel:${phone}`}
            className="flex items-center gap-[6px] mt-[9px] text-white/80 text-[12px]
                       hover:text-white transition-colors w-fit"
            aria-label={`Call ${phone}`}
          >
            <PhoneIcon />
            {phone}
          </a>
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
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07
               A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.4
               a2 2 0 0 1 1.99-2.18h3a2 2 0 0 1 2 1.72
               c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91
               a16 16 0 0 0 6.08 6.08l.96-.96a2 2 0 0 1 2.11-.45
               12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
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
