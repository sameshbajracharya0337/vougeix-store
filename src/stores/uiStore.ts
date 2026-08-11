import { create } from 'zustand'

interface UIState {
  searchOpen: boolean
  mobileNavOpen: boolean
  sizeGuideOpen: boolean
  activeModal: string | null

  openSearch: () => void
  closeSearch: () => void
  toggleSearch: () => void

  openMobileNav: () => void
  closeMobileNav: () => void

  openSizeGuide: () => void
  closeSizeGuide: () => void

  openModal: (id: string) => void
  closeModal: () => void
}

export const useUIStore = create<UIState>((set) => ({
  searchOpen: false,
  mobileNavOpen: false,
  sizeGuideOpen: false,
  activeModal: null,

  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),

  openMobileNav: () => set({ mobileNavOpen: true }),
  closeMobileNav: () => set({ mobileNavOpen: false }),

  openSizeGuide: () => set({ sizeGuideOpen: true }),
  closeSizeGuide: () => set({ sizeGuideOpen: false }),

  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),
}))
