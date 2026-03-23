'use client';

import Link from 'next/link';
import { MapPin, Star, Users, Shield } from 'lucide-react';
import Button from '@/components/ui/button';
import PropertyGrid from '@/components/properties/property-grid';
import PropertySearch from '@/components/properties/property-search';

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">Find Your Perfect Stay</h1>
            <p className="text-xl mb-8 text-blue-100">
              Discover and book amazing accommodations worldwide
            </p>
            <PropertySearch />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Global Coverage</h3>
              <p className="text-gray-600">Properties worldwide at your fingertips</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Quality Assurance</h3>
              <p className="text-gray-600">Verified properties with genuine reviews</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Expert Support</h3>
              <p className="text-gray-600">24/7 customer service available</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Secure Booking</h3>
              <p className="text-gray-600">Safe and encrypted transactions</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Properties</h2>
              <p className="text-gray-600">Discover our handpicked selection of premium accommodations</p>
            </div>
            <Link href="/properties">
              <Button>View All Properties</Button>
            </Link>
          </div>
          <PropertyGrid featured />
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">List Your Property</h2>
            <p className="text-xl mb-8 text-blue-100">
              Start earning by sharing your accommodations with travelers
            </p>
            <Link href="/register">
              <Button variant="outline" className="bg-white text-blue-600 hover:bg-gray-100">
                Become a Host
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
