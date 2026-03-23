'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Custom Error Page
 *
 * Global error boundary component that handles unhandled exceptions.
 * Must be a client component ('use client') to properly handle errors.
 * Uses dark OLED theme with professional styling.
 */
interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to external error tracking service
    console.error('Application error:', error);

    // Optional: Send to error tracking service (e.g., Sentry, LogRocket)
    // if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    //   captureException(error);
    // }
  }, [error]);

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center px-4">
      {/* Background gradient accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-md">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 mb-6">
          <AlertCircle className="w-10 h-10 text-red-400" strokeWidth={1.5} />
        </div>

        {/* Error Code */}
        <div className="mb-4">
          <h1 className="text-7xl font-bold text-[#F8FAFC] font-[Plus_Jakarta_Sans]">
            500
          </h1>
          <p className="text-sm text-red-400/80 font-medium tracking-widest uppercase mt-2">
            Something Went Wrong
          </p>
        </div>

        {/* Message */}
        <p className="text-[#F8FAFC]/70 text-base leading-relaxed mb-8 font-[Plus_Jakarta_Sans]">
          An unexpected error occurred while processing your request. Our team has
          been notified and we're working to resolve this issue.
        </p>

        {/* Error Details (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-red-500/5 border border-red-400/30 rounded-lg p-4 mb-8 text-left max-h-40 overflow-y-auto">
            <p className="text-xs text-red-400 font-mono mb-2">Error Details:</p>
            <p className="text-xs text-[#F8FAFC]/60 font-mono break-words">
              {error.message || 'Unknown error'}
            </p>
            {error.digest && (
              <p className="text-xs text-[#F8FAFC]/50 font-mono mt-2">
                ID: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Status Information */}
        <div className="bg-[#020617]/50 border border-[#F8FAFC]/10 rounded-xl p-5 mb-8">
          <p className="text-xs text-[#F8FAFC]/60 font-medium mb-3">
            What you can do:
          </p>
          <ul className="space-y-2 text-sm text-[#F8FAFC]/70">
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Try refreshing the page or go back to the previous screen</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Clear your browser cache and try again</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Contact support if the problem persists</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={reset}
            className="flex-1 px-6 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg font-medium transition-colors duration-200 text-sm font-[Plus_Jakarta_Sans] border border-green-400/30 hover:border-green-400/50 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="flex-1 px-6 py-3 bg-green-500 hover:bg-green-600 text-[#020617] rounded-lg font-medium transition-colors duration-200 text-sm font-[Plus_Jakarta_Sans]"
          >
            Go to Dashboard
          </Link>
        </div>

        {/* Support Section */}
        <div className="mt-8 pt-8 border-t border-[#F8FAFC]/10">
          <p className="text-xs text-[#F8FAFC]/50 mb-3">Need help?</p>
          <Link
            href="/support"
            className="text-green-400 hover:text-green-300 text-sm font-medium transition-colors duration-200 font-[Plus_Jakarta_Sans]"
          >
            Contact Support
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-[#F8FAFC]/40">
        <p>AMS - Accommodation Management System</p>
      </div>
    </div>
  );
}
