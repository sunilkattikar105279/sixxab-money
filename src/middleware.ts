import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Keeps the Supabase session fresh on every request, and sends signed-out visitors to sign-in for member pages.
const MEMBER_ONLY = ['/my-money', '/onboarding', '/admin'];
export async function middleware(req: NextRequest) {
  // A sign-in email whose return address Supabase didn't accept lands on the Site URL (the home page) with ?code=.
  // Hand any such code to the auth callback, so the visitor is signed in instead of seeing a page that ignores it.
  const path0 = req.nextUrl.pathname;
  const code = req.nextUrl.searchParams.get('code');
  if (code && !path0.startsWith('/auth/') && !path0.startsWith('/api/')) {
    const to = req.nextUrl.clone();
    to.pathname = '/auth/callback';
    to.search = `?code=${encodeURIComponent(code)}&next=${encodeURIComponent(path0 === '/' || path0 === '/login' || path0 === '/join' ? '/my-money' : path0)}`;
    return NextResponse.redirect(to);
  }
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return res;
  const sb = createServerClient(url, anon, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();
  const path = req.nextUrl.pathname;
  if (!user && MEMBER_ONLY.some((p) => path === p || path.startsWith(p + '/'))) {
    const to = req.nextUrl.clone();
    to.pathname = '/login';
    to.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(to);
  }
  return res;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*opengraph-image|.*\\.(?:png|jpg|svg|mp4)$).*)'] };
