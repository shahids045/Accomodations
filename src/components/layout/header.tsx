'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import Input from '@/components/ui/input';
import Avatar from '@/components/ui/avatar';
import DropdownMenu, { type MenuItemConfig } from '@/components/ui/dropdown-menu';
import { Bell, Search, LogOut, Settings, User, MapPin, Menu } from 'lucide-react';

interface DashboardHeaderProps {
  title?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  onSearch?: (query: string) => void;
  notificationCount?: number;
  onNotificationClick?: () => void;
  userInitials?: string;
  userRole?: string;
  onMenuItemClick?: (itemId: string) => void;
  onSignOut?: () => void;
  className?: string;
  isDashboard?: boolean;
}

export const DashboardHeader = React.forwardRef<HTMLHeaderElement, DashboardHeaderProps>(
  (
    {
      title,
      breadcrumbs,
      onSearch,
      notificationCount,
      onNotificationClick,
      userInitials = 'U',
      userRole = 'User',
      onMenuItemClick,
      onSignOut,
      className,
    },
    ref
  ) => {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      onSearch?.(e.target.value);
    };

    const userMenuItems: MenuItemConfig[] = [
      { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
      { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
      { id: 'sign-out', label: 'Sign Out', icon: <LogOut className="h-4 w-4" />, variant: 'danger' },
    ];

    const handleUserMenuClick = (itemId: string) => {
      if (itemId === 'sign-out') {
        onSignOut?.();
      } else {
        onMenuItemClick?.(itemId);
      }
    };

    return (
      <header
        ref={ref}
        className={cn(
          'sticky top-0 z-40 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm transition-colors duration-200',
          className
        )}
      >
        <div className="flex h-16 items-center justify-between px-6 gap-4">
          {/* Left: Title / Breadcrumbs */}
          <div className="min-w-0 flex-1">
            {title && <h1 className="text-xl font-bold text-slate-50">{title}</h1>}
            {breadcrumbs && (
              <nav className="flex items-center gap-2 text-sm">
                {breadcrumbs.map((crumb, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && <span className="text-slate-600">/</span>}
                    {crumb.href ? (
                      <a href={crumb.href} className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
                        {crumb.label}
                      </a>
                    ) : (
                      <span className="text-slate-50 font-medium">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            )}
          </div>

          {/* Right: Search, Notifications, User Menu */}
          <div className="flex items-center gap-4">
            {/* Search */}
            {onSearch && (
              <div className="hidden sm:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="w-64 pl-9 bg-slate-800 border-slate-700 text-slate-50 placeholder-slate-500"
                />
              </div>
            )}

            {/* Notifications */}
            <button
              onClick={onNotificationClick}
              className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:text-slate-50 hover:bg-slate-800 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {notificationCount && notificationCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center h-5 w-5 rounded-full bg-red-600 text-white text-xs font-bold">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>

            {/* User Menu */}
            <DropdownMenu
              trigger={
                <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-slate-800 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500">
                  <Avatar size="sm" initials={userInitials} />
                </button>
              }
              items={userMenuItems}
              onItemClick={handleUserMenuClick}
              align="right"
            />
          </div>
        </div>
      </header>
    );
  }
);

DashboardHeader.displayName = 'DashboardHeader';

// Marketing Header (original)
export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-950 border-b border-slate-800 shadow-sm">
      <div className="container py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-green-500 hover:text-green-400 transition-colors duration-200">
          <MapPin className="w-6 h-6" />
          Accommodation
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/properties" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
            Properties
          </Link>
          <Link href="/bookings" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
            Bookings
          </Link>
          <Link href="/dashboard" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
            Dashboard
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 bg-green-500 text-slate-950 rounded-lg hover:bg-green-400 transition-colors duration-200 font-medium cursor-pointer"
          >
            Sign Up
          </Link>
        </div>

        <button
          className="md:hidden cursor-pointer text-slate-400 hover:text-slate-50 transition-colors duration-200"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {isOpen && (
        <nav className="md:hidden border-t border-slate-800 bg-slate-900">
          <div className="container py-4 flex flex-col gap-4">
            <Link href="/properties" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
              Properties
            </Link>
            <Link href="/bookings" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
              Bookings
            </Link>
            <Link href="/dashboard" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
              Dashboard
            </Link>
            <Link href="/login" className="text-slate-400 hover:text-slate-50 transition-colors duration-200">
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-green-500 text-slate-950 rounded-lg hover:bg-green-400 transition-colors duration-200 text-center font-medium cursor-pointer"
            >
              Sign Up
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
