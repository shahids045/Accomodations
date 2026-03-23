import { create } from 'zustand';

interface SearchStore {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  setLocation: (location: string) => void;
  setCheckIn: (checkIn: string) => void;
  setCheckOut: (checkOut: string) => void;
  setGuests: (guests: number) => void;
  reset: () => void;
}

export const useSearchStore = create<SearchStore>((set) => ({
  location: '',
  checkIn: '',
  checkOut: '',
  guests: 1,
  setLocation: (location) => set({ location }),
  setCheckIn: (checkIn) => set({ checkIn }),
  setCheckOut: (checkOut) => set({ checkOut }),
  setGuests: (guests) => set({ guests }),
  reset: () =>
    set({
      location: '',
      checkIn: '',
      checkOut: '',
      guests: 1,
    }),
}));
