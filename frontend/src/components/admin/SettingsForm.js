'use client';

import { useState, useEffect } from 'react';

/**
 * Admin settings form — Contact Information.
 * Matches /design/admin-settings.html exactly:
 * WhatsApp, Phone, Email, Address fields with matching icons.
 *
 * Props:
 *   broker   {object|null}  – current broker data
 *   onSave   {function}     – called with { phone, whatsapp, email, address }
 *   loading  {boolean}
 *   error    {string|null}
 *   success  {boolean}
 */
export default function SettingsForm({ broker, onSave, loading, error, success }) {
  const [whatsapp, setWhatsapp] = useState('');
  const [phone,    setPhone]    = useState('');
  const [email,    setEmail]    = useState('');
  const [address,  setAddress]  = useState('');

  // Populate fields when broker data loads
  useEffect(() => {
    if (broker) {
      setWhatsapp(broker.whatsapp || '');
      setPhone(broker.phone       || '');
      setEmail(broker.email       || '');
      setAddress(broker.address   || '');
    }
  }, [broker]);

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ phone, whatsapp, email, address });
  }

  const fieldClass = `border border-border rounded-[7px] px-[12px] py-[10px]
    font-[inherit] text-[14px] text-text outline-none
    focus:border-green transition-colors
    disabled:opacity-50 w-full`;

  return (
    <div className="bg-card border border-border rounded-[11px] p-[15px] mb-[12px]">

      {/* Card header */}
      <div className="flex items-center gap-[7px] mb-[14px]">
        <PhoneIcon className="w-[16px] h-[16px] flex-shrink-0 text-green" />
        <span className="text-[13px] font-bold text-green">Contact Information</span>
      </div>

      {/* Feedback banners */}
      {error && (
        <div role="alert"
             className="bg-[#fee2e2] border border-[#fca5a5] text-danger
                        rounded-[8px] px-[12px] py-[9px] text-[12px] font-medium mb-[14px]">
          {error}
        </div>
      )}
      {success && (
        <div role="status"
             className="bg-[#dcfce7] border border-[#86efac] text-[#16a34a]
                        rounded-[8px] px-[12px] py-[9px] text-[12px] font-medium mb-[14px]">
          ✓ Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[10px]">

        {/* WhatsApp */}
        <div className="flex flex-col gap-[4px]">
          <label className="flex items-center gap-[5px] text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
            <WAIcon />
            WhatsApp Number
          </label>
          <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)}
                 placeholder="0305 3505722" disabled={loading} className={fieldClass} />
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-[4px]">
          <label className="flex items-center gap-[5px] text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
            <PhoneIcon />
            Phone Number
          </label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                 placeholder="0305 3505722" disabled={loading} className={fieldClass} />
        </div>

        {/* Email */}
        <div className="flex flex-col gap-[4px]">
          <label className="flex items-center gap-[5px] text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
            <MailIcon />
            Email Address
          </label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                 placeholder="JBBrokers223@gmail.com" disabled={loading} className={fieldClass} />
        </div>

        {/* Address */}
        <div className="flex flex-col gap-[4px]">
          <label className="flex items-center gap-[5px] text-[10px] font-bold text-muted uppercase tracking-[0.4px]">
            <PinIcon />
            Address
          </label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                 placeholder="Mohammadi Trade Tower, Karachi" disabled={loading} className={fieldClass} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green hover:bg-green-dark text-white font-bold
                     text-[14px] rounded-[8px] py-[13px] mt-[4px]
                     transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────

function WAIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.4a2 2 0 0 1 1.99-2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.08 6.08l.96-.96a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
