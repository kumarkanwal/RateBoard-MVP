'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login }    from '@/lib/api';
import { saveCredentials } from '@/lib/auth';
import { BROKER, FOOTER } from '@/data/config';

/**
 * Admin login page — /admin
 * Validates credentials against the backend, stores them on success,
 * then redirects to /admin/products.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [username,  setUsername]  = useState('');
  const [password,  setPassword]  = useState('');
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(username.trim(), password);
      saveCredentials(username.trim(), password);
      router.replace('/admin/products');
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-green flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-[400px]">

        {/* Logo card */}
        <div className="text-center mb-[28px]">
          <div
            className="w-[64px] h-[64px] rounded-[14px] mx-auto mb-[14px]
                       bg-green-dark border-2 border-gold/40
                       flex items-center justify-center
                       text-[26px] font-extrabold text-gold"
          >
            {BROKER.initials}
          </div>
          <h1 className="text-white text-[22px] font-bold">{BROKER.name}</h1>
          <p className="text-white/60 text-[12px] mt-[4px]">Admin Panel</p>
        </div>

        {/* Login form card */}
        <div className="bg-card rounded-[14px] p-[24px] shadow-lg">

          <h2 className="text-[16px] font-bold text-green mb-[20px]">Sign in</h2>

          {error && (
            <div
              role="alert"
              className="bg-[#fee2e2] border border-[#fca5a5] text-danger
                         rounded-[8px] px-[12px] py-[10px] text-[13px]
                         font-medium mb-[16px]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-[14px]">

            <div className="flex flex-col gap-[5px]">
              <label
                htmlFor="username"
                className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                disabled={loading}
                className="border border-border rounded-[7px] px-[12px] py-[10px]
                           text-[14px] text-text font-[inherit] outline-none
                           focus:border-green transition-colors
                           disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-[5px]">
              <label
                htmlFor="password"
                className="text-[10px] font-bold text-muted uppercase tracking-[0.4px]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="border border-border rounded-[7px] px-[12px] py-[10px]
                           text-[14px] text-text font-[inherit] outline-none
                           focus:border-green transition-colors
                           disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-green hover:bg-green-dark text-white font-bold
                         text-[14px] rounded-[8px] py-[13px] mt-[4px]
                         transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-[11px] mt-[20px]">
          {FOOTER.poweredBy}{' '}
          <a href={FOOTER.brandUrl} target="_blank" rel="noopener noreferrer"
             className="text-gold/70 hover:text-gold">
            {FOOTER.brand}
          </a>
        </p>
      </div>
    </div>
  );
}
