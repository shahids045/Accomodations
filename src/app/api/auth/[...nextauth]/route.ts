import { handlers } from '@/lib/auth';

/**
 * NextAuth API route handler
 *
 * This file handles all authentication routes:
 * - /api/auth/signin - Sign in page
 * - /api/auth/callback/[provider] - OAuth callback
 * - /api/auth/session - Get current session
 * - /api/auth/signout - Sign out
 *
 * Route segments match NextAuth.js route structure with [...nextauth] catch-all
 */

export const { GET, POST } = handlers;
