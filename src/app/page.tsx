'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Calendar,
  Building2,
  TrendingUp,
  Shield,
  ArrowRight,
  Check
} from 'lucide-react';

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const features = [
    {
      id: 1,
      icon: Calendar,
      title: 'Booking Management',
      description: 'Streamline reservations with advanced scheduling, automated confirmations, and real-time availability tracking across all properties.'
    },
    {
      id: 2,
      icon: Building2,
      title: 'Property Control',
      description: 'Centralized dashboard to manage properties, room inventory, amenities, and maintenance schedules in one unified platform.'
    },
    {
      id: 3,
      icon: TrendingUp,
      title: 'Financial Tracking',
      description: 'Monitor revenue, invoicing, payments, and financial reporting with comprehensive analytics and insights.'
    },
    {
      id: 4,
      icon: Shield,
      title: 'Compliance & Audit',
      description: 'Enterprise-grade security, regulatory compliance tracking, and complete audit trails for all transactions and changes.'
    }
  ];

  return (
    <div className="min-h-screen bg-secondary-950 text-secondary-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        {/* Background gradient accent */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-success-500/5 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-40 w-80 h-80 bg-primary-500/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center space-y-8">
            {/* Logo/Brand */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary-900/50 border border-secondary-800">
              <Building2 className="w-5 h-5 text-success-500" />
              <span className="text-sm font-medium text-secondary-300">Enterprise Solutions</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="block text-secondary-50">Accommodation</span>
              <span className="block bg-gradient-to-r from-success-400 to-success-500 bg-clip-text text-transparent">
                Management System
              </span>
            </h1>

            {/* Subtext */}
            <p className="max-w-2xl mx-auto text-xl text-secondary-400 leading-relaxed">
              Enterprise-grade accommodation booking and property management platform designed for large-scale operations. Streamline your accommodation ecosystem with comprehensive controls, real-time analytics, and seamless integrations.
            </p>

            {/* CTA Button */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/signin">
                <button className="group relative px-8 py-4 bg-success-500 hover:bg-success-600 text-secondary-950 font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 cursor-pointer active:scale-95">
                  Get Started
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </Link>
              <button className="px-8 py-4 bg-secondary-900 hover:bg-secondary-800 text-secondary-50 font-semibold rounded-xl border border-secondary-800 transition-all duration-200 cursor-pointer active:scale-95">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-secondary-950 to-secondary-900/50">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-secondary-50">
              Powerful Features
            </h2>
            <p className="text-lg text-secondary-400">
              Everything you need to manage accommodations at enterprise scale
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  onMouseEnter={() => setHoveredFeature(feature.id)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  className="group relative p-8 rounded-xl bg-secondary-900/50 border border-secondary-800 hover:border-success-500/30 transition-all duration-200 cursor-pointer"
                >
                  {/* Hover background effect */}
                  <div className="absolute inset-0 rounded-xl bg-success-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10"></div>

                  {/* Icon Container */}
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-success-500/10 group-hover:bg-success-500/20 transition-colors duration-200 mb-4">
                    <Icon className="w-6 h-6 text-success-400" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-secondary-50 mb-3 group-hover:text-success-400 transition-colors duration-200">
                    {feature.title}
                  </h3>
                  <p className="text-secondary-400 leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Arrow indicator */}
                  <div className="mt-4 inline-flex items-center gap-2 text-success-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="text-sm font-medium">Learn more</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-secondary-50">
              Why AMS?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              'Real-time synchronization across all properties',
              'Advanced reporting and financial analytics',
              'Multi-user support with granular permissions',
              'Automated compliance and audit logging',
              '24/7 enterprise-grade support',
              'Scalable architecture for unlimited growth'
            ].map((benefit, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="flex-shrink-0">
                  <Check className="w-6 h-6 text-success-500 mt-0.5" />
                </div>
                <p className="text-secondary-300 text-lg">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-secondary-800 py-12 px-4 sm:px-6 lg:px-8 bg-secondary-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-success-500" />
              <span className="text-lg font-semibold text-secondary-50">AMS</span>
            </div>
            <p className="text-secondary-400 text-sm">
              Copyright 2026 Accommodation Management System. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-secondary-400">
              <a href="#" className="hover:text-success-500 transition-colors duration-150 cursor-pointer">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-success-500 transition-colors duration-150 cursor-pointer">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
