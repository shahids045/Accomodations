import NextAuth from 'next-auth';
import { type NextAuthConfig } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import AzureADProvider from 'next-auth/providers/azure-ad';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './prisma';
import { type DefaultSession } from 'next-auth';

/**
 * Module augmentation for NextAuth types
 * Extends session and token to include custom fields
 */
declare module 'next-auth' {
  interface Session extends DefaultSession {
    user: DefaultSession['user'] & {
      id: string;
      organizationId: string;
      role: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
      propertyIds: string[];
    };
  }

  interface JWT {
    organizationId?: string;
    role?: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
    propertyIds?: string[];
  }
}

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),

  providers: [
    /**
     * Azure AD Provider - Primary SSO for enterprise customers
     * Requires: AZURE_AD_CLIENT_ID, AZURE_AD_CLIENT_SECRET, AZURE_AD_TENANT_ID
     */
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID || '',
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET || '',
      tenantId: process.env.AZURE_AD_TENANT_ID || 'common',
    }),

    /**
     * Google Provider - Secondary OAuth provider
     * Requires: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
     */
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),

    /**
     * Credentials Provider - For development and testing
     * DO NOT USE IN PRODUCTION
     */
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'user@example.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Development/testing only - real implementation would check database
        if (process.env.NODE_ENV !== 'development') {
          return null;
        }

        if (credentials?.email && credentials?.password) {
          // In production, verify against hashed password in database
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            include: {
              accounts: {
                select: { provider: true },
              },
            },
          });

          if (user && user.accounts.length === 0) {
            // User exists and uses credentials (not SSO)
            // Here you would verify the password hash
            return {
              id: user.id,
              email: user.email,
              name: user.name,
            };
          }
        }

        return null;
      },
    }),
  ],

  // Session configuration
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // Update every 24 hours
  },

  // JWT configuration
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  // Custom pages
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
    newUser: '/auth/onboarding',
  },

  // Event callbacks for audit logging
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      console.log(`[AUTH] User signed in: ${user.email} via ${account?.provider}`);

      // Audit logging: log sign-in event to database
      // await prisma.auditLog.create({
      //   data: {
      //     action: 'SIGN_IN',
      //     userId: user.id,
      //     provider: account?.provider,
      //     ipAddress: request.headers['x-forwarded-for'],
      //   },
      // });
    },

    async signOut({ token }) {
      console.log(`[AUTH] User signed out: ${token.email}`);

      // Audit logging: log sign-out event
      // await prisma.auditLog.create({
      //   data: {
      //     action: 'SIGN_OUT',
      //     userId: token.sub,
      //   },
      // });
    },
  },

  // Callbacks for custom behavior
  callbacks: {
    /**
     * JWT callback - Called when JWT is created or updated
     * Use this to add custom claims to the token
     */
    async jwt({ token, user, account, isNewUser }) {
      if (user) {
        token.sub = user.id;

        // Fetch user role and organization from database
        const userRecord = await prisma.user.findUnique({
          where: { id: user.id },
          include: {
            userRoles: {
              select: { role: true },
            },
            properties: {
              select: { id: true },
            },
          },
        });

        if (userRecord) {
          // Add organization ID (assumes first property's organization)
          // In a real system, this would be stored on the user record
          const firstProperty = userRecord.properties[0];
          if (firstProperty) {
            const property = await prisma.property.findUnique({
              where: { id: firstProperty.id },
              select: { organizationId: true },
            });
            token.organizationId = property?.organizationId;
          }

          // Add role and property IDs
          token.role = userRecord.userRoles[0]?.role || 'USER';
          token.propertyIds = userRecord.properties.map(p => p.id);
        }
      }

      return token;
    },

    /**
     * Session callback - Called when session is retrieved
     * Use this to expose data to the client
     */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub || '';
        session.user.organizationId = token.organizationId || '';
        session.user.role = (token.role as any) || 'USER';
        session.user.propertyIds = (token.propertyIds as string[]) || [];
      }
      return session;
    },

    /**
     * Authorized callback - Called on every request for route protection
     * Return true to allow, false to deny, or Response to redirect
     */
    async authorized({ auth, request }) {
      const { pathname } = request.nextUrl;

      // Public routes - always allow
      const publicRoutes = [
        '/',
        '/auth/signin',
        '/auth/signup',
        '/auth/error',
        '/auth/callback',
      ];

      if (publicRoutes.some(route => pathname.startsWith(route))) {
        return true;
      }

      // API routes - check authentication
      if (pathname.startsWith('/api/auth')) {
        return true; // NextAuth handles this
      }

      // tRPC routes - must be authenticated
      if (pathname.startsWith('/api/trpc')) {
        return !!auth?.user;
      }

      // Admin routes - require ADMIN or SUPER_ADMIN role
      if (pathname.startsWith('/admin')) {
        if (!auth?.user) {
          return false;
        }
        const userRole = auth.user.role as string;
        if (!['ADMIN', 'SUPER_ADMIN'].includes(userRole)) {
          return Response.redirect(new URL('/dashboard', request.nextUrl));
        }
        return true;
      }

      // Dashboard routes - must be authenticated
      if (pathname.startsWith('/dashboard')) {
        return !!auth?.user;
      }

      // Default - deny unless authenticated
      return !!auth?.user;
    },

    /**
     * Redirect callback - Called when user is redirected after sign in
     */
    async redirect({ url, baseUrl }) {
      // Prevent open redirect
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      } else if (new URL(url).origin === baseUrl) {
        return url;
      }
      return baseUrl + '/dashboard';
    },

    /**
     * Sign in callback - Called before user is signed in
     * Return true to allow, false to deny
     */
    async signIn({ user, account, profile, email, credentials }) {
      // Allow all providers in development
      if (process.env.NODE_ENV === 'development') {
        return true;
      }

      // In production, you might check:
      // - Email domain whitelist
      // - User status (suspended, etc.)
      // - First-time user onboarding completion
      return true;
    },
  },
};

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth(authConfig);
