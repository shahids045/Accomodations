import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

/**
 * Custom 404 Page
 *
 * Displayed when a route cannot be found in the application.
 * Uses dark OLED theme with professional styling.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center px-4">
      {/* Background gradient accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-md">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 mb-6">
          <AlertTriangle className="w-10 h-10 text-red-400" strokeWidth={1.5} />
        </div>

        {/* Error Code */}
        <div className="mb-4">
          <h1 className="text-7xl font-bold text-[#F8FAFC] font-[Plus_Jakarta_Sans]">
            404
          </h1>
          <p className="text-sm text-green-400/80 font-medium tracking-widest uppercase mt-2">
            Page Not Found
          </p>
        </div>

        {/* Message */}
        <p className="text-[#F8FAFC]/70 text-base leading-relaxed mb-8 font-[Plus_Jakarta_Sans]">
          The page you're looking for doesn't exist or has been moved. Check the
          URL and try again.
        </p>

        {/* Helpful Suggestions */}
        <div className="bg-[#020617]/50 border border-[#F8FAFC]/10 rounded-xl p-5 mb-8 text-left">
          <p className="text-xs text-[#F8FAFC]/60 font-medium mb-3">
            Try these suggestions:
          </p>
          <ul className="space-y-2 text-sm text-[#F8FAFC]/70">
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Check the URL for typos or incorrect paths</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Use the navigation menu to find what you need</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">•</span>
              <span>Contact support if you believe this is an error</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="flex-1 px-6 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg font-medium transition-colors duration-200 text-sm font-[Plus_Jakarta_Sans] border border-green-400/30 hover:border-green-400/50"
          >
            Go Home
          </Link>
          <Link
            href="/dashboard"
            className="flex-1 px-6 py-3 bg-green-500 hover:bg-green-600 text-[#020617] rounded-lg font-medium transition-colors duration-200 text-sm font-[Plus_Jakarta_Sans]"
          >
            Dashboard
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
