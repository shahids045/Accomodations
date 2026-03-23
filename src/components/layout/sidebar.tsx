'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import Avatar from '@/components/ui/avatar';
import {
  Menu,
  X,
  LayoutDashboard,
  Calendar,
  Home,
  Users,
  CheckSquare,
  BarChart3,
  Settings,
  Shield,
  ChevronDown,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: number;
  disabled?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  sections: NavSection[];
  currentPath: string;
  userInitials?: string;
  userRole?: string;
  userImage?: string;
  onNavClick?: (href: string) => void;
  collapsible?: boolean;
}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      sections,
      currentPath,
      userInitials = 'U',
      userRole = 'User',
      userImage,
      onNavClick,
      collapsible = true,
    },
    ref
  ) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleNavClick = (href: string) => {
      onNavClick?.(href);
      setIsMobileOpen(false);
    };

    return (
      <>
        {/* Mobile Toggle */}
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="lg:hidden fixed top-4 left-4 z-40 rounded-lg bg-slate-900/80 p-2 shadow-md cursor-pointer transition-colors duration-200 hover:bg-slate-800 text-slate-50"
          aria-label="Toggle sidebar"
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Sidebar */}
        <aside
          ref={ref}
          className={cn(
            'fixed left-0 top-0 bottom-0 z-30 flex flex-col border-r border-slate-800 bg-slate-950 transition-all duration-300',
            {
              'w-64': !isCollapsed,
              'w-20': isCollapsed,
              'translate-x-0': isMobileOpen,
              '-translate-x-full lg:translate-x-0': !isMobileOpen,
              'lg:w-64': !isCollapsed,
              'lg:w-20': isCollapsed,
            }
          )}
          role="navigation"
          aria-label="Main navigation"
        >
          {/* Logo Area */}
          <div className={cn('border-b border-slate-800 px-4 py-6', { 'px-3': isCollapsed })}>
            <div className="flex items-center justify-between gap-2">
              <div className={cn('flex items-center gap-2', { hidden: isCollapsed })}>
                <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-green-500 text-slate-950 font-bold">
                  A
                </div>
                <span className="text-lg font-bold text-slate-50">AMS</span>
              </div>
              {collapsible && !isCollapsed && (
                <button
                  onClick={() => setIsCollapsed(true)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500"
                  aria-label="Collapse sidebar"
                >
                  <ChevronDown className="h-4 w-4 rotate-90" />
                </button>
              )}
              {collapsible && isCollapsed && (
                <button
                  onClick={() => setIsCollapsed(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500"
                  aria-label="Expand sidebar"
                >
                  <ChevronDown className="h-4 w-4 -rotate-90" />
                </button>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {sections.map((section) => (
              <div key={section.title}>
                {!isCollapsed && (
                  <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {section.title}
                  </h3>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive = currentPath === item.href;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => handleNavClick(item.href)}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2.5 min-h-11 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-green-500',
                          {
                            'bg-slate-900 text-green-500': isActive,
                            'text-slate-400 hover:bg-slate-900 hover:text-slate-50': !isActive && !item.disabled,
                            'text-slate-600 cursor-not-allowed': item.disabled,
                            'justify-center': isCollapsed,
                          }
                        )}
                        title={isCollapsed ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.icon}
                        {!isCollapsed && (
                          <>
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-red-600 text-white text-xs font-semibold">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* User Profile */}
          <div className={cn('border-t border-slate-800 px-3 py-4')}>
            <button
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 min-h-11 transition-colors duration-200 hover:bg-slate-900 cursor-pointer focus-visible:ring-2 focus-visible:ring-green-500',
                { 'justify-center': isCollapsed }
              )}
              title={isCollapsed ? userRole : undefined}
            >
              <Avatar size="sm" initials={userInitials} />
              {!isCollapsed && (
                <div className="flex-1 text-left">
                  <p className="text-xs font-semibold text-slate-50">{userInitials}</p>
                  <p className="text-xs text-slate-400">{userRole}</p>
                </div>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/50 lg:hidden cursor-pointer"
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </>
    );
  }
);

Sidebar.displayName = 'Sidebar';

export default Sidebar;
