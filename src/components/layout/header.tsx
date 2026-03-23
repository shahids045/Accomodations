'use client';

import Link from 'next/link';
import { MapPin, Menu } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
          <MapPin className="w-6 h-6" />
          Accommodation
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/properties" className="text-gray-700 hover:text-blue-600">
            Properties
          </Link>
          <Link href="/bookings" className="text-gray-700 hover:text-blue-600">
            Bookings
          </Link>
          <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
            Dashboard
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" className="text-gray-700 hover:text-blue-600">
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>

        <button
          className="md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {isOpen && (
        <nav className="md:hidden border-t border-gray-200 bg-gray-50">
          <div className="container py-4 flex flex-col gap-4">
            <Link href="/properties" className="text-gray-700 hover:text-blue-600">
              Properties
            </Link>
            <Link href="/bookings" className="text-gray-700 hover:text-blue-600">
              Bookings
            </Link>
            <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
              Dashboard
            </Link>
            <Link href="/login" className="text-gray-700 hover:text-blue-600">
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center"
            >
              Sign Up
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
