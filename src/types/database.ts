// Manually maintained Supabase type definitions.
// Replace with `supabase gen types typescript` output once you have a live project.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned'

export type PaymentMethod = 'cod' | 'bank_transfer' | 'card' | 'paypal'
export type PaymentStatus = 'pending' | 'received' | 'failed'
export type UserRole = 'customer' | 'admin'
export type Gender = 'men' | 'women' | 'unisex' | 'kids'

// ---- Row types --------------------------------------------------------

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Address {
  id: string
  user_id: string
  label: string | null
  full_name: string
  phone: string
  line1: string
  line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  is_default: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  parent_id: string | null
  image_url: string | null
  sort_order: number
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  category_id: string
  brand: string | null
  gender: Gender
  material: string | null
  care_instructions: string | null
  base_price: number
  compare_at_price: number | null
  is_active: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
}

export interface ProductVariant {
  id: string
  product_id: string
  size: string
  color_name: string
  color_hex: string
  sku: string
  stock_qty: number
  price_override: number | null
}

export interface ProductImage {
  id: string
  product_id: string
  storage_path: string
  alt_text: string
  color_name: string | null
  sort_order: number
  is_primary: boolean
}

export interface Review {
  id: string
  product_id: string
  user_id: string
  rating: number
  title: string
  comment: string
  is_verified_purchase: boolean
  is_visible: boolean
  created_at: string
  reviewer?: { full_name: string | null } | null
}

export interface Wishlist {
  id: string
  user_id: string
  product_id: string
  variant_id: string | null
}

export interface CartItem {
  id: string
  user_id: string | null
  session_id: string | null
  variant_id: string
  quantity: number
  added_at: string
}

export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  subtotal: number
  shipping_fee: number
  discount: number
  total: number
  shipping_address: Json
  notes: string | null
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  variant_id: string | null
  product_name: string
  size: string
  color_name: string
  color_hex: string
  sku: string
  unit_price: number
  quantity: number
  image_url: string | null
}

export interface OrderStatusHistory {
  id: string
  order_id: string
  status: OrderStatus
  note: string | null
  changed_by: string | null
  created_at: string
}

// ---- Enriched / joined types ------------------------------------------

export interface ProductWithDetails extends Product {
  category: Category
  variants: ProductVariant[]
  images: ProductImage[]
  reviews?: Review[]
  avg_rating?: number
  review_count?: number
}

export interface CartItemWithVariant extends CartItem {
  variant: ProductVariant & {
    product: Product & { images: ProductImage[] }
  }
}

export interface OrderWithItems extends Order {
  items: OrderItem[]
  status_history: OrderStatusHistory[]
}

export interface OrderWithItemsOnly extends Order {
  items: OrderItem[]
}

export interface AdminCustomer {
  id: string
  full_name: string | null
  phone: string | null
  email: string
  role: UserRole
  created_at: string
  order_count: number
  total_spent: number
}

// ---- Supabase Database shape ------------------------------------------

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>
      }
      addresses: {
        Row: Address
        Insert: Omit<Address, 'id'>
        Update: Partial<Omit<Address, 'id' | 'user_id'>>
      }
      categories: {
        Row: Category
        Insert: Omit<Category, 'id'>
        Update: Partial<Omit<Category, 'id'>>
      }
      products: {
        Row: Product
        Insert: Omit<Product, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>
      }
      product_variants: {
        Row: ProductVariant
        Insert: Omit<ProductVariant, 'id'>
        Update: Partial<Omit<ProductVariant, 'id' | 'product_id'>>
      }
      product_images: {
        Row: ProductImage
        Insert: Omit<ProductImage, 'id'>
        Update: Partial<Omit<ProductImage, 'id' | 'product_id'>>
      }
      reviews: {
        Row: Review
        Insert: Omit<Review, 'id' | 'created_at'>
        Update: Partial<Omit<Review, 'id' | 'user_id' | 'product_id' | 'created_at'>>
      }
      wishlists: {
        Row: Wishlist
        Insert: Omit<Wishlist, 'id'>
        Update: never
      }
      cart_items: {
        Row: CartItem
        Insert: Omit<CartItem, 'id' | 'added_at'>
        Update: Pick<CartItem, 'quantity'>
      }
      orders: {
        Row: Order
        Insert: Omit<Order, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Order, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
      }
      order_items: {
        Row: OrderItem
        Insert: Omit<OrderItem, 'id'>
        Update: never
      }
      order_status_history: {
        Row: OrderStatusHistory
        Insert: Omit<OrderStatusHistory, 'id' | 'created_at'>
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: {
      cancel_order: {
        Args: { p_order_id: string }
        Returns: void
      }
      request_return: {
        Args: { p_order_id: string; p_reason: string }
        Returns: void
      }
      admin_list_customers: {
        Args: Record<string, never>
        Returns: AdminCustomer[]
      }
    }
    Enums: Record<string, never>
  }
}
