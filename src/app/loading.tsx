/**
 * Global Loading State
 *
 * Displayed during page transitions and data loading.
 * Uses dark OLED theme with animated loading indicator.
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center px-4">
      {/* Background gradient accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-green-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Animated Loading Indicator */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center">
            {/* Outer rotating ring */}
            <div className="w-16 h-16 rounded-full border-2 border-[#F8FAFC]/10 border-t-green-500 border-r-green-500/50 animate-spin"></div>

            {/* Inner pulsing dot */}
            <div className="absolute w-4 h-4 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </div>

        {/* Loading Text */}
        <div>
          <h2 className="text-xl font-semibold text-[#F8FAFC] mb-2 font-[Plus_Jakarta_Sans]">
            Loading
          </h2>
          <p className="text-sm text-[#F8FAFC]/60 font-[Plus_Jakarta_Sans]">
            Please wait while we prepare your content...
          </p>
        </div>

        {/* Status Indicator */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500/50 animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-green-500/50 animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 rounded-full bg-green-500/50 animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-[#F8FAFC]/40">
        <p>AMS - Accommodation Management System</p>
      </div>
    </div>
  );
}
