import { NextResponse } from 'next/server';

const AUTH_COOKIE  = 'rb_admin_token';
const PROTECTED    = ['/admin/products', '/admin/settings'];
const LOGIN_PATH   = '/admin';

/**
 * Edge middleware: protect all /admin/* pages except the login page itself.
 *
 * Flow:
 *   - /admin/products or /admin/settings without cookie → redirect to /admin
 *   - /admin with cookie already set → redirect to /admin/products
 *   - Everything else → pass through
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));

  if (isProtected && !token) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === LOGIN_PATH && token) {
    const productsUrl = new URL('/admin/products', request.url);
    return NextResponse.redirect(productsUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin',
    '/admin/products',
    '/admin/products/:path*',
    '/admin/settings',
    '/admin/settings/:path*',
  ],
};
