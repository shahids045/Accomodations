import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@/server/routers/_app';

/**
 * tRPC React client initialization
 */
export const trpc = createTRPCReact<AppRouter>();

/**
 * Create tRPC client with proper configuration
 */
export function getTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${getBaseUrl()}/api/trpc`,
        // Send cookies along with requests
        credentials: 'include',
        async headers() {
          return {
            'x-client-version': '1.0.0',
          };
        },
      }),
    ],
  });
}

/**
 * Get the base URL for API calls
 */
function getBaseUrl() {
  if (typeof window !== 'undefined') {
    // Browser context
    return '';
  }

  if (process.env.VERCEL_URL) {
    // Vercel deployment
    return `https://${process.env.VERCEL_URL}`;
  }

  // Default to localhost
  return `http://localhost:${process.env.PORT || 3000}`;
}

export default trpc;
