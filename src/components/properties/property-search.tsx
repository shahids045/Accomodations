'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import Input from '@/components/ui/input';
import Button from '@/components/ui/button';
import { useSearchStore } from '@/store/use-search-store';

export default function PropertySearch() {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const { setLocation: setStoreLocation, setCheckIn, setCheckOut } = useSearchStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setStoreLocation(location);
    router.push('/properties');
  };

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <Input
            type="text"
            placeholder="Where are you going?"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
          <Input
            type="date"
            className="w-full"
            onChange={(e) => setCheckIn(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
          <Input
            type="date"
            className="w-full"
            onChange={(e) => setCheckOut(e.target.value)}
          />
        </div>
      </div>

      <Button
        type="submit"
        className="w-full mt-4 flex items-center justify-center gap-2"
      >
        <Search className="w-4 h-4" />
        Search Properties
      </Button>
    </form>
  );
}
