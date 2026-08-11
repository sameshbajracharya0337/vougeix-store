import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { ShieldCheck, Banknote, Building2, CreditCard, Wallet, Lock, MapPin, PlusCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/contexts/AuthContext'
import { useCartStore } from '@/stores/cartStore'
import { Input, Button, Textarea } from '@/components/ui'
import { formatPrice, getPaymentMethodLabel } from '@/lib/utils'
import type { PaymentMethod, Address } from '@/types/database'

const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(6, 'Phone number is required'),
  line1: z.string().min(3, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
  notes: z.string().optional(),
})

type AddressFormValues = z.infer<typeof addressSchema>

export default function Checkout() {
  const navigate = useNavigate()
  const { user } = useAuthContext()
  const { items, subtotal, clearCart } = useCartStore()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const orderPlacedRef = useRef(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      country: 'United States',
    },
  })

  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new'>('new')

  const { data: savedAddresses } = useQuery({
    queryKey: ['addresses', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id)
      return (data as Address[]) ?? []
    },
    enabled: !!user,
  })

  const applyAddress = (addr: Address) => {
    setValue('fullName', addr.full_name)
    setValue('phone', addr.phone)
    setValue('line1', addr.line1)
    setValue('line2', addr.line2 || '')
    setValue('city', addr.city)
    setValue('state', addr.state)
    setValue('postalCode', addr.postal_code)
    setValue('country', addr.country)
  }

  const selectSavedAddress = (addr: Address) => {
    setSelectedAddressId(addr.id)
    applyAddress(addr)
  }

  const selectNewAddress = () => {
    setSelectedAddressId('new')
    setValue('fullName', '')
    setValue('phone', '')
    setValue('line1', '')
    setValue('line2', '')
    setValue('city', '')
    setValue('state', '')
    setValue('postalCode', '')
    setValue('country', 'United States')
  }

  // Pre-fill the form with the default (or first) saved address on load.
  const didPrefillRef = useRef(false)
  useEffect(() => {
    if (didPrefillRef.current || !savedAddresses || savedAddresses.length === 0) return
    didPrefillRef.current = true
    const defaultAddr = savedAddresses.find((a) => a.is_default) || savedAddresses[0]
    selectSavedAddress(defaultAddr)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedAddresses])

  useEffect(() => {
    if (items.length === 0 && !orderPlacedRef.current) navigate('/cart')
  }, [items.length, navigate])

  if (items.length === 0) {
    return null
  }

  const shippingFee = subtotal() >= 150 ? 0 : 15
  const total = subtotal() + shippingFee

  const onSubmitOrder = async (values: AddressFormValues) => {
    if (!user) {
      navigate('/auth/login')
      return
    }

    setIsSubmitting(true)
    setServerError(null)

    try {
      // 1. Create Order
      const shippingSnapshot = {
        fullName: values.fullName,
        phone: values.phone,
        line1: values.line1,
        line2: values.line2,
        city: values.city,
        state: values.state,
        postalCode: values.postalCode,
        country: values.country,
      }

      const { data: order, error: orderError } = await (supabase.from('orders') as any)
        .insert({
          user_id: user.id,
          status: 'pending',
          payment_method: paymentMethod,
          payment_status: 'pending',
          subtotal: subtotal(),
          shipping_fee: shippingFee,
          discount: 0,
          total,
          shipping_address: shippingSnapshot,
          notes: values.notes || null,
        })
        .select('id')
        .single()

      if (orderError || !order) throw orderError || new Error('Failed to create order')

      // 2. Create Order Items (snapshot)
      const orderItems = items.map((item) => ({
        order_id: order.id,
        variant_id: item.variantId,
        product_name: item.productName,
        size: item.size,
        color_name: item.colorName,
        color_hex: item.colorHex,
        sku: item.sku,
        unit_price: item.price,
        quantity: item.quantity,
        image_url: item.imageUrl,
      }))

      const { error: itemsError } = await (supabase.from('order_items') as any).insert(orderItems)
      if (itemsError) throw itemsError

      // 3. Create initial status history entry
      await (supabase.from('order_status_history') as any).insert({
        order_id: order.id,
        status: 'pending',
        note: 'Order placed by customer via ' + getPaymentMethodLabel(paymentMethod),
        changed_by: user.id,
      })

      // Clear cart & navigate to confirmation
      orderPlacedRef.current = true
      clearCart()
      navigate(`/order-confirmation/${order.id}`)
    } catch (err: unknown) {
      const e = err as Error
      setServerError(e.message || 'Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container-page py-12 space-y-10">
      <div className="border-b border-mist pb-6">
        <span className="label-caps">Checkout</span>
        <h1 className="editorial-heading text-3xl md:text-5xl mt-1">Shipping & Payment</h1>
      </div>

      {serverError && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4" role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmitOrder)} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Form & Payment Selection */}
        <div className="lg:col-span-2 space-y-10">
          {/* Step 1: Shipping Address */}
          <section className="space-y-6">
            <h3 className="font-display text-xl font-medium border-b border-mist pb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-ink text-paper-pure text-xs flex items-center justify-center font-body">1</span>
              Shipping Address
            </h3>

            {savedAddresses && savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => selectSavedAddress(addr)}
                    className={`text-left p-4 border transition-all ${
                      selectedAddressId === addr.id
                        ? 'border-ink bg-paper-warm ring-1 ring-ink'
                        : 'border-mist hover:border-ash'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-2xs uppercase tracking-widest font-semibold text-sand-dark">
                      <MapPin size={12} /> {addr.label || 'Address'} {addr.is_default && '· Default'}
                    </div>
                    <p className="text-xs text-ink font-medium mt-1">{addr.full_name}</p>
                    <p className="text-2xs text-ash">{addr.line1}, {addr.city}, {addr.state} {addr.postal_code}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={selectNewAddress}
                  className={`text-left p-4 border transition-all flex items-center gap-2 text-xs font-medium ${
                    selectedAddressId === 'new'
                      ? 'border-ink bg-paper-warm ring-1 ring-ink text-ink'
                      : 'border-mist hover:border-ash text-ash'
                  }`}
                >
                  <PlusCircle size={16} /> Enter a New Address
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Full Name *" error={errors.fullName?.message} {...register('fullName')} />
              <Input label="Phone Number *" error={errors.phone?.message} {...register('phone')} />
              <div className="sm:col-span-2">
                <Input label="Street Address *" error={errors.line1?.message} {...register('line1')} />
              </div>
              <div className="sm:col-span-2">
                <Input label="Apartment, suite, etc. (optional)" {...register('line2')} />
              </div>
              <Input label="City *" error={errors.city?.message} {...register('city')} />
              <Input label="State / Province *" error={errors.state?.message} {...register('state')} />
              <Input label="Postal / ZIP Code *" error={errors.postalCode?.message} {...register('postalCode')} />
              <Input label="Country" defaultValue="United States" readOnly className="bg-paper-warm" {...register('country')} />
            </div>

            <Textarea label="Order Notes (Optional)" placeholder="Special delivery instructions…" {...register('notes')} />
          </section>

          {/* Step 2: Payment Method */}
          <section className="space-y-6">
            <h3 className="font-display text-xl font-medium border-b border-mist pb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-ink text-paper-pure text-xs flex items-center justify-center font-body">2</span>
              Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {([
                { value: 'cod', icon: Banknote, title: 'Cash on Delivery', desc: 'Pay with cash upon package arrival.' },
                { value: 'bank_transfer', icon: Building2, title: 'Direct Bank Transfer', desc: 'Manual wire transfer to our bank account.' },
                { value: 'card', icon: CreditCard, title: 'Credit / Debit Card', desc: 'Visa, Mastercard, American Express.' },
                { value: 'paypal', icon: Wallet, title: 'PayPal', desc: 'Pay securely with your PayPal account.' },
              ] as const).map((opt) => (
                <label
                  key={opt.value}
                  className={`p-6 border cursor-pointer transition-all ${
                    paymentMethod === opt.value
                      ? 'border-ink bg-paper-warm ring-1 ring-ink'
                      : 'border-mist hover:border-ash'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <opt.icon size={24} className="text-sand-dark" />
                      <div>
                        <h4 className="font-medium text-sm text-ink">{opt.title}</h4>
                        <p className="text-xs text-ash mt-0.5">{opt.desc}</p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={paymentMethod === opt.value}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="accent-ink"
                    />
                  </div>
                </label>
              ))}
            </div>

            {/* Bank details panel */}
            {paymentMethod === 'bank_transfer' && (
              <div className="bg-paper-warm border border-mist p-6 text-xs text-ash space-y-2">
                <p className="font-semibold text-ink uppercase tracking-wider">Our Bank Account Details:</p>
                <p><strong className="text-ink">Bank Name:</strong> VOGUE.IX National Reserve Bank</p>
                <p><strong className="text-ink">Account Name:</strong> VOGUE.IX Apparel Corp</p>
                <p><strong className="text-ink">Account Number:</strong> 8890-4412-9901-34</p>
                <p><strong className="text-ink">SWIFT/BIC Code:</strong> VOGUS22XX</p>
                <p className="mt-2 text-warning italic">
                  * Please use your Order ID as the reference on your wire transfer.
                </p>
              </div>
            )}

            {/* Card details panel (demo only — never submitted or stored) */}
            {paymentMethod === 'card' && (
              <div className="bg-paper-warm border border-mist p-6 space-y-4">
                <div className="flex items-center gap-2 text-2xs text-ash uppercase tracking-wider font-semibold">
                  <Lock size={12} /> Demo checkout — no real charge is made, details are never stored
                </div>
                <Input
                  label="Card Number"
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  value={cardDetails.number}
                  onChange={(e) => setCardDetails((p) => ({ ...p, number: e.target.value }))}
                />
                <Input
                  label="Name on Card"
                  placeholder="Full name as shown on card"
                  value={cardDetails.name}
                  onChange={(e) => setCardDetails((p) => ({ ...p, name: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Expiry (MM/YY)"
                    placeholder="12/28"
                    maxLength={5}
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails((p) => ({ ...p, expiry: e.target.value }))}
                  />
                  <Input
                    label="CVV"
                    placeholder="123"
                    maxLength={4}
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails((p) => ({ ...p, cvv: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {/* PayPal panel */}
            {paymentMethod === 'paypal' && (
              <div className="bg-paper-warm border border-mist p-6 text-xs text-ash space-y-2">
                <p className="font-semibold text-ink uppercase tracking-wider flex items-center gap-2">
                  <Lock size={12} /> Demo checkout
                </p>
                <p>
                  In a live store you'd be redirected to PayPal to approve this payment securely. For this demo,
                  just place your order below and it will be recorded as a PayPal order.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Order Review */}
        <div className="bg-paper-warm border border-mist p-8 space-y-6 h-fit sticky top-24">
          <h3 className="font-display text-xl font-medium border-b border-mist pb-4">
            Items in Bag ({items.length})
          </h3>

          <div className="divide-y divide-mist max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.variantId} className="py-3 flex gap-3 text-xs">
                <div className="w-12 h-16 bg-mist shrink-0">
                  {item.imageUrl && <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink truncate">{item.productName}</p>
                  <p className="text-ash">{item.colorName} · {item.size} × {item.quantity}</p>
                  <p className="font-semibold text-ink mt-1">{formatPrice(item.price * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-mist pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-ash">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal())}</span>
            </div>
            <div className="flex justify-between text-ash">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</span>
            </div>
            <div className="flex justify-between font-semibold text-ink text-base pt-2 border-t border-mist">
              <span>Total Amount</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Button
            id="place-order-btn"
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            className="w-full"
            leftIcon={<ShieldCheck size={18} />}
          >
            Place Order
          </Button>

          <p className="text-2xs text-ash text-center">
            By placing this order you agree to our Terms of Sale and Privacy Policy.
          </p>
        </div>
      </form>
    </div>
  )
}
