import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken')?.value;
  const userRole = request.cookies.get('userRole')?.value;
  
  const { pathname } = request.nextUrl;

  // If trying to access dashboard routes
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Role-based routing
    if (pathname.startsWith('/dashboard/customer') && userRole !== 'customer') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    
    if (pathname.startsWith('/dashboard/provider') && userRole !== 'provider') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if (pathname.startsWith('/dashboard/admin') && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Redirect authenticated users from login/register
  if ((pathname.startsWith('/login') || pathname.startsWith('/register')) && token) {
    if (userRole === 'admin') return NextResponse.redirect(new URL('/dashboard/admin', request.url));
    if (userRole === 'provider') return NextResponse.redirect(new URL('/dashboard/provider', request.url));
    if (userRole === 'customer') return NextResponse.redirect(new URL('/dashboard/customer', request.url));
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
};
