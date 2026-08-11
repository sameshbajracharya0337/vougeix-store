import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import type { ProductVariant, Product, ProductImage } from '@/types/database'

export interface CartItemLocal {
  variantId: string
  productId: string
  productName: string
  size: string
  colorName: string
  colorHex: string
  sku: string
  price: number
  imageUrl: string | null
  quantity: number
}

interface CartState {
  // Guests: items live only in localStorage. Logged-in users: items are
  // additionally written through to the cart_items table so the cart
  // follows them across devices.
  items: CartItemLocal[]
  sessionId: string
  isOpen: boolean
  userId: string | null

  // Actions
  addItem: (item: CartItemLocal) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  setItems: (items: CartItemLocal[]) => void
  syncCartForUser: (userId: string) => Promise<void>
  clearCartOnLogout: () => void

  // Computed
  totalItems: () => number
  subtotal: () => number
}

function generateSessionId(): string {
  return crypto.randomUUID()
}

async function writeCartItem(userId: string, item: CartItemLocal) {
  await (supabase.from('cart_items') as any).upsert(
    { user_id: userId, variant_id: item.variantId, quantity: item.quantity },
    { onConflict: 'user_id,variant_id' }
  )
}

async function deleteCartItem(userId: string, variantId: string) {
  await supabase.from('cart_items').delete().eq('user_id', userId).eq('variant_id', variantId)
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      sessionId: generateSessionId(),
      isOpen: false,
      userId: null,

      addItem: (newItem) => {
        set((state) => {
          const existing = state.items.find((i) => i.variantId === newItem.variantId)
          const items = existing
            ? state.items.map((i) =>
                i.variantId === newItem.variantId
                  ? { ...i, quantity: i.quantity + newItem.quantity }
                  : i
              )
            : [...state.items, newItem]
          return { items }
        })
        const { userId, items } = get()
        if (userId) {
          const updated = items.find((i) => i.variantId === newItem.variantId)
          if (updated) writeCartItem(userId, updated)
        }
      },

      removeItem: (variantId) => {
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        }))
        const { userId } = get()
        if (userId) deleteCartItem(userId, variantId)
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i
          ),
        }))
        const { userId, items } = get()
        if (userId) {
          const updated = items.find((i) => i.variantId === variantId)
          if (updated) writeCartItem(userId, updated)
        }
      },

      clearCart: () => {
        set({ items: [] })
        const { userId } = get()
        if (userId) supabase.from('cart_items').delete().eq('user_id', userId)
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      setItems: (items) => set({ items }),

      // Called on login (including session restore on page load). Merges
      // the local (guest) cart with whatever is already saved server-side
      // for this account, preferring local quantities since they reflect
      // the most recent activity on this device, then writes the merged
      // result back so both sides agree.
      syncCartForUser: async (userId) => {
        const { data } = await (supabase.from('cart_items') as any)
          .select('quantity, variant:product_variants(*, product:products(*, images:product_images(*)))')
          .eq('user_id', userId)

        const serverItems: CartItemLocal[] = (data ?? [])
          .filter((row: any) => row.variant && row.variant.product)
          .map((row: any) => buildCartItem(row.variant, row.variant.product, row.variant.product.images ?? [], row.quantity))

        const localItems = get().items
        const localIds = new Set(localItems.map((i) => i.variantId))
        const merged = [
          ...localItems,
          ...serverItems.filter((i) => !localIds.has(i.variantId)),
        ]

        set({ items: merged, userId })
        await Promise.all(merged.map((item) => writeCartItem(userId, item)))
      },

      clearCartOnLogout: () => set({ items: [], userId: null }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: 'vogueix-cart',
      partialize: (state) => ({
        items: state.items,
        sessionId: state.sessionId,
      }),
    }
  )
)

// Helper to build CartItemLocal from DB types
export function buildCartItem(
  variant: ProductVariant,
  product: Product,
  images: ProductImage[],
  quantity: number
): CartItemLocal {
  const primaryImage =
    images.find((img) => img.color_name === variant.color_name && img.is_primary) ??
    images.find((img) => img.is_primary) ??
    images[0] ??
    null

  return {
    variantId: variant.id,
    productId: product.id,
    productName: product.name,
    size: variant.size,
    colorName: variant.color_name,
    colorHex: variant.color_hex,
    sku: variant.sku,
    price: variant.price_override ?? product.base_price,
    imageUrl: primaryImage?.storage_path ?? null,
    quantity,
  }
}
