'use client';

import { useState } from 'react';
import Link          from 'next/link';

import { useAdmin }          from '@/hooks/useAdmin';
import { BROKER, FOOTER }    from '@/data/config';
import { updateBrokerSettings } from '@/lib/api';
import Footer        from '@/components/shared/Footer';
import SettingsForm  from '@/components/admin/SettingsForm';

/**
 * Admin settings page — /admin/settings
 * Matches /design/admin-settings.html exactly.
 */
export default function AdminSettingsPage() {
  const { isReady, broker, authHeader, logout } = useAdmin();

  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [success, setSuccess] = useState(false);

  async function handleSave(fields) {
    if (!broker) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await updateBrokerSettings(broker.id, fields, authHeader);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (!isReady) {
    return (
      <div className="min-h-screen bg-green flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-green">
      <div className="w-full mx-auto flex flex-col flex-1
                      max-w-[480px] sm:max-w-[540px] md:max-w-[640px]
                      bg-bg shadow-lg">

        {/* ── Header ── */}
        <header className="bg-green w-full px-4 pt-[14px] pb-[10px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[10px]">
              <div className="w-[46px] h-[46px] rounded-[9px] flex items-center justify-center
                              flex-shrink-0 text-[19px] font-extrabold text-gold
                              bg-green-dark border border-gold/35">
                {BROKER.initials}
              </div>
              <div>
                <div className="text-white text-[20px] font-bold leading-tight">
                  {broker?.name ?? BROKER.name}
                </div>
                <div className="text-white/[0.72] text-[11px] mt-[2px]">{BROKER.tagline}</div>
              </div>
            </div>
            <div className="flex items-center gap-[8px]">
              <div className="relative">
                <button className="w-[36px] h-[36px] rounded-full bg-white/10
                                   flex items-center justify-center text-white/80
                                   hover:bg-white/20 transition-colors"
                        aria-label="Notifications (coming soon)">
                  <BellIcon />
                </button>
                <span className="absolute -top-[3px] -right-[3px]
                                 w-[16px] h-[16px] rounded-full bg-gold
                                 text-[9px] font-bold text-green-dark
                                 flex items-center justify-center">0</span>
              </div>
              <button onClick={logout}
                      className="text-white/70 hover:text-white text-[11px] font-semibold
                                 bg-white/10 hover:bg-white/20 rounded-[6px]
                                 px-[8px] py-[5px] transition-colors">
                Logout
              </button>
            </div>
          </div>
          <div className="inline-flex items-center gap-[5px] mt-[8px]
                          bg-gold text-green-dark text-[10px] font-bold
                          uppercase tracking-[0.6px] px-[9px] py-[3px] rounded-full">
            <LockIcon />
            Admin Panel
          </div>
        </header>

        {/* ── Caution stripe ── */}
        <div className="h-[7px] w-full flex-shrink-0"
             style={{ background: 'repeating-linear-gradient(-45deg,#f3a712 0px,#f3a712 8px,#111 8px,#111 16px)' }}
             aria-hidden="true" />

        {/* ── Nav ── */}
        <nav className="flex bg-white border-b border-border sticky top-0 z-10">
          {[
            { key: 'products', label: 'Products', href: '/admin/products', icon: <BoxIcon /> },
            { key: 'settings', label: 'Settings', href: '/admin/settings', icon: <GearIcon /> },
          ].map(({ key, label, href, icon }) => (
            <Link key={key} href={href}
                  className={['flex-1 flex items-center justify-center gap-[6px]',
                              'px-[8px] py-[13px] text-[13px] font-semibold',
                              'transition-colors border-b-[2.5px]',
                              key === 'settings'
                                ? 'text-green border-green'
                                : 'text-muted border-transparent hover:text-green',
                             ].join(' ')}>
              {icon} {label}
            </Link>
          ))}
        </nav>

        {/* ── Body ── */}
        <main className="flex-1 px-[14px] pt-[14px] pb-[28px]">
          <SettingsForm
            broker={broker}
            onSave={handleSave}
            loading={loading}
            error={error}
            success={success}
          />
        </main>

        <Footer />
      </div>
    </div>
  );
}

function BellIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>; }
function LockIcon() { return <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function BoxIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>; }
function GearIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>; }
