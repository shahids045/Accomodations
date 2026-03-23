import { auth } from '@/lib/auth';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * Middleware for authentication and authorization
 *
 * This middleware runs on every request and:
 * 1. Checks authentication status via NextAuth session
 * 2. Enforces route protection rules
 * 3. Adds property scope context to requests
 * 4. Handles role-based access control
 */

// Routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/auth/callback',
];

// Routes that require authentication
const PROTECTED_ROUTES = [
  '/dashboard',
  '/admin',
  '/api/trpc',
];

// Routes that require admin role
const ADMIN_ROUTES = ['/admin'];

export default auth((req: NextRequest) => {
  const { pathname } = req.nextUrl;

  // Check if route is public
  const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route));

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Get session from request
  const session = (req as any).auth;
  const isAuthenticated = !!session?.user;

  // Protect routes
  if (!isAuthenticated) {
    // Check if trying to access protected route
    const isProtectedRoute = PROTECTED_ROUTES.some(route =>
      pathname.startsWith(route)
    );

    if (isProtectedRoute) {
      const signInUrl = new URL('/auth/signin', req.nextUrl.origin);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Role-based access control for admin routes
  if (isAuthenticated) {
    const isAdminRoute = ADMIN_ROUTES.some(route => pathname.startsWith(route));

    if (isAdminRoute) {
      const userRole = session.user?.role;
      const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

      if (!isAdmin) {
        return NextResponse.redirect(new URL('/dashboard', req.nextUrl.origin));
      }
    }
  }

  // Add tenant context header for property-scoped data
  if (isAuthenticated && session.user?.organizationId) {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-organization-id', session.user.organizationId);
    requestHeaders.set('x-property-ids', session.user.propertyIds?.join(',') || '');
    requestHeaders.set('x-user-role', session.user.role || 'USER');

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
});

/**
 * Matcher configuration
 *
 * This defines which routes the middleware runs on.
 * Exclude static assets, public files, and Next.js internals.
 */
export const config = {
  matcher: [
    // Include all routes
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
