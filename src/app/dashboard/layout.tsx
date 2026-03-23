'use client';

import Link from 'next/link';
import { LayoutDashboard, Building2, Calendar, Settings, LogOut } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 py-8 container">
      {/* Sidebar */}
      <aside className="md:col-span-1">
        <nav className="bg-white rounded-lg border border-gray-200 p-4 sticky top-24">
          <ul className="space-y-2">
            <li>
              <Link
                href="/dashboard"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Overview</span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/properties"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <Building2 className="w-5 h-5" />
                <span>Properties</span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/bookings"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <Calendar className="w-5 h-5" />
                <span>Bookings</span>
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </Link>
            </li>
            <li className="border-t border-gray-200 pt-2 mt-2">
              <button className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition">
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="md:col-span-4">{children}</main>
    </div>
  );
}
