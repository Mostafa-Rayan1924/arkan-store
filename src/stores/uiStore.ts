import { create } from 'zustand'

interface UiState {
  cartOpen: boolean
  mobileMenuOpen: boolean
  filtersOpen: boolean
  setCartOpen: (open: boolean) => void
  setMobileMenuOpen: (open: boolean) => void
  setFiltersOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  cartOpen: false,
  mobileMenuOpen: false,
  filtersOpen: false,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
}))
