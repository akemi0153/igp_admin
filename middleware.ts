import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get session from cookie (Supabase stores session in auth.token cookie)
  const authToken = request.cookies.get('sb-auth-token');
  const hasSession = !!authToken;

  // If user is not logged in and trying to access dashboard, redirect to login
  if (!hasSession && pathname === '/') {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  // If user is logged in and trying to access auth pages, redirect to dashboard
  if (hasSession && (pathname === '/auth/login' || pathname === '/auth/signup')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/auth/login', '/auth/signup'],
};
