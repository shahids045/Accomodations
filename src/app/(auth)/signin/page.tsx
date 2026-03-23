'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, Building2, Eye, EyeOff } from 'lucide-react';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // TODO: Implement real sign-in via NextAuth
      console.log({ email, password });
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (err) {
      setError('Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAzureSignIn = async () => {
    setLoading(true);
    try {
      // TODO: Implement Azure AD OAuth
      console.log('Azure AD sign-in initiated');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      // TODO: Implement Google OAuth
      console.log('Google sign-in initiated');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-secondary-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background accent elements */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-success-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-secondary-900/80 backdrop-blur border border-secondary-800 shadow-2xl p-8 sm:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            {/* Logo */}
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-success-500/10 border border-success-500/20 mb-6">
              <Building2 className="w-7 h-7 text-success-500" />
            </div>

            <h1 className="text-3xl font-bold text-secondary-50 mb-2">
              Sign In
            </h1>
            <p className="text-secondary-400">
              Access your accommodation management account
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-error-500/10 border border-error-500/20">
              <p className="text-error-400 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Email & Password Form */}
          <form onSubmit={handleSubmit} className="space-y-5 mb-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-500 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-secondary-800/50 border border-secondary-700 text-secondary-50 placeholder-secondary-500 focus:outline-none focus:border-success-500 focus:ring-1 focus:ring-success-500/30 transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-200 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-500 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3 rounded-lg bg-secondary-800/50 border border-secondary-700 text-secondary-50 placeholder-secondary-500 focus:outline-none focus:border-success-500 focus:ring-1 focus:ring-success-500/30 transition-all duration-200"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-500 hover:text-secondary-300 transition-colors duration-150 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm text-success-400 hover:text-success-300 transition-colors duration-150 cursor-pointer font-medium"
              >
                Forgot password?
              </Link>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg bg-success-500 hover:bg-success-600 disabled:bg-success-500/50 text-secondary-950 font-semibold transition-all duration-200 cursor-pointer active:scale-95 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-secondary-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-secondary-900/80 text-secondary-500">Or continue with</span>
            </div>
          </div>

          {/* SSO Buttons */}
          <div className="space-y-3 mb-6">
            {/* Azure AD Button */}
            <button
              type="button"
              onClick={handleAzureSignIn}
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-secondary-800/50 hover:bg-secondary-800 border border-secondary-700 hover:border-secondary-600 text-secondary-50 font-medium transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6v-11.4H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z" />
              </svg>
              Sign in with Azure AD
            </button>

            {/* Google Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-secondary-800/50 hover:bg-secondary-800 border border-secondary-700 hover:border-secondary-600 text-secondary-50 font-medium transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4" />
              </svg>
              Sign in with Google
            </button>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <p className="text-secondary-400">
              Don't have an account?{' '}
              <Link
                href="/register"
                className="text-success-400 hover:text-success-300 font-semibold transition-colors duration-150 cursor-pointer"
              >
                Create one
              </Link>
            </p>
          </div>

          {/* Footer Text */}
          <div className="mt-8 pt-6 border-t border-secondary-800">
            <p className="text-xs text-secondary-500 text-center">
              By signing in, you agree to our{' '}
              <a href="#" className="text-success-400 hover:text-success-300 transition-colors duration-150 cursor-pointer">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-success-400 hover:text-success-300 transition-colors duration-150 cursor-pointer">
                Privacy Policy
              </a>
            </p>
          </div>
        </div>

        {/* Bottom Helper Text */}
        <p className="text-center text-secondary-500 text-sm mt-6">
          Need help?{' '}
          <a href="#" className="text-success-400 hover:text-success-300 transition-colors duration-150 cursor-pointer font-medium">
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}
