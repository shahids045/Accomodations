import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/types';

// ============================================================================
// UI Store
// ============================================================================

interface UiState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;

  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    duration?: number;
  }>;
  addNotification: (
    message: string,
    type: 'success' | 'error' | 'info' | 'warning',
    duration?: number
  ) => void;
  removeNotification: (id: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      notifications: [],
      addNotification: (message, type, duration = 5000) => {
        const id = `${Date.now()}-${Math.random()}`;
        set((state) => ({
          notifications: [...state.notifications, { id, message, type, duration }],
        }));

        if (duration > 0) {
          setTimeout(() => {
            set((state) => ({
              notifications: state.notifications.filter((n) => n.id !== id),
            }));
          }, duration);
        }
      },
      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),
    }),
    {
      name: 'ams-ui-store',
      partialize: (state) => ({ theme: state.theme, sidebarOpen: state.sidebarOpen }),
    }
  )
);

// ============================================================================
// Auth Store
// ============================================================================

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;

  isAuthenticated: boolean;
  setIsAuthenticated: (authenticated: boolean) => void;

  permissions: string[];
  setPermissions: (permissions: string[]) => void;
  hasPermission: (permission: string) => boolean;

  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  error: string | null;
  setError: (error: string | null) => void;

  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  setUser: (user) => {
    set({ user });
    set({ isAuthenticated: user !== null });
  },

  isAuthenticated: false,
  setIsAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),

  permissions: [],
  setPermissions: (permissions) => set({ permissions }),
  hasPermission: (permission) => {
    const { permissions } = get();
    return permissions.includes(permission);
  },

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  error: null,
  setError: (error) => set({ error }),

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      permissions: [],
      error: null,
    });
  },
}));

// ============================================================================
// Search/Filter Store
// ============================================================================

interface SearchState {
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  filters: Record<string, unknown>;
  setFilter: (key: string, value: unknown) => void;
  clearFilters: () => void;

  sortBy: string;
  setSortBy: (sortBy: string) => void;

  page: number;
  setPage: (page: number) => void;

  limit: number;
  setLimit: (limit: number) => void;

  reset: () => void;
}

const defaultSearchState = {
  searchQuery: '',
  filters: {},
  sortBy: 'createdAt',
  page: 1,
  limit: 20,
};

export const useSearchStore = create<SearchState>((set) => ({
  ...defaultSearchState,

  setSearchQuery: (query) => set({ searchQuery: query }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
      },
    })),

  clearFilters: () =>
    set({
      filters: {},
      page: 1,
    }),

  setSortBy: (sortBy) => set({ sortBy }),

  setPage: (page) => set({ page }),

  setLimit: (limit) => set({ limit }),

  reset: () => set(defaultSearchState),
}));

// ============================================================================
// Modal Store
// ============================================================================

interface ModalState {
  isOpen: boolean;
  type: string | null;
  data: Record<string, unknown> | null;
  openModal: (type: string, data?: Record<string, unknown>) => void;
  closeModal: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isOpen: false,
  type: null,
  data: null,
  openModal: (type, data = null) => set({ isOpen: true, type, data }),
  closeModal: () => set({ isOpen: false, type: null, data: null }),
}));

// ============================================================================
// Form Store (for multi-step forms)
// ============================================================================

interface FormState {
  formData: Record<string, unknown>;
  setFormData: (data: Record<string, unknown>) => void;
  updateFormField: (field: string, value: unknown) => void;
  clearFormData: () => void;

  currentStep: number;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;
}

export const useFormStore = create<FormState>((set) => ({
  formData: {},
  setFormData: (data) => set({ formData: data }),
  updateFormField: (field, value) =>
    set((state) => ({
      formData: { ...state.formData, [field]: value },
    })),
  clearFormData: () => set({ formData: {} }),

  currentStep: 0,
  setCurrentStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),
  previousStep: () =>
    set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),
}));
