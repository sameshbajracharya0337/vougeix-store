import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(dateStr))
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getImageUrl(storagePath: string): string {
  // If it's already a full URL (e.g. Unsplash), return as-is
  if (storagePath.startsWith('http')) return storagePath
  // Otherwise construct Supabase Storage public URL
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
  return `${supabaseUrl}/storage/v1/object/public/product-images/${storagePath}`
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    return_requested: 'Return Requested',
    returned: 'Returned',
  }
  return labels[status] ?? status
}

export function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'status-pending',
    confirmed: 'badge bg-blue-50 text-blue-700',
    processing: 'status-processing',
    shipped: 'badge bg-purple-50 text-purple-700',
    delivered: 'status-delivered',
    cancelled: 'status-cancelled',
    return_requested: 'badge bg-orange-50 text-orange-700',
    returned: 'badge bg-orange-50 text-orange-700',
  }
  return classes[status] ?? 'badge-mist'
}

export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cod: 'Cash on Delivery',
    bank_transfer: 'Direct Bank Transfer',
    card: 'Credit / Debit Card',
    paypal: 'PayPal',
  }
  return labels[method] ?? method
}
