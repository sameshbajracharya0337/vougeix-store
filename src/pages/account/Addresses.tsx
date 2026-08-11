import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, MapPin, Pencil, Star } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/contexts/AuthContext'
import type { Address } from '@/types/database'
import { Button, Input, Modal, Skeleton } from '@/components/ui'
import { useForm } from 'react-hook-form'
import { toast } from '@/stores/toastStore'

interface AddressFormValues {
  label: string
  fullName: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  postalCode: string
  country: string
}

export default function AccountAddresses() {
  const { user } = useAuthContext()
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { data: addresses, isLoading } = useQuery({
    queryKey: ['addresses', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id)
      return (data as Address[]) ?? []
    },
    enabled: !!user,
  })

  const { register, handleSubmit, reset } = useForm<AddressFormValues>()

  const openAddModal = () => {
    setEditingId(null)
    reset({ label: '', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'United States' })
    setModalOpen(true)
  }

  const openEditModal = (addr: Address) => {
    setEditingId(addr.id)
    reset({
      label: addr.label || '',
      fullName: addr.full_name,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country,
    })
    setModalOpen(true)
  }

  const saveMutation = useMutation({
    mutationFn: async (values: AddressFormValues) => {
      if (!user) return
      const payload = {
        label: values.label || 'Home',
        full_name: values.fullName,
        phone: values.phone,
        line1: values.line1,
        line2: values.line2 || null,
        city: values.city,
        state: values.state,
        postal_code: values.postalCode,
        country: values.country || 'US',
      }

      if (editingId) {
        const { error } = await (supabase.from('addresses') as any).update(payload).eq('id', editingId)
        if (error) throw error
      } else {
        const { error } = await (supabase.from('addresses') as any).insert({
          ...payload,
          user_id: user.id,
          is_default: addresses?.length === 0,
        })
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      setModalOpen(false)
      toast.success(editingId ? 'Address updated' : 'Address added')
      setEditingId(null)
      reset()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('addresses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Address removed')
    },
  })

  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user) return
      const { error: clearError } = await (supabase.from('addresses') as any)
        .update({ is_default: false })
        .eq('user_id', user.id)
      if (clearError) throw clearError

      const { error: setError } = await (supabase.from('addresses') as any)
        .update({ is_default: true })
        .eq('id', id)
      if (setError) throw setError
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Default address updated')
    },
  })

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between border-b border-mist pb-4">
        <div>
          <span className="label-caps">Account</span>
          <h1 className="editorial-heading text-3xl mt-1">Saved Addresses</h1>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus size={16} />}
          onClick={openAddModal}
        >
          Add Address
        </Button>
      </div>

      {isLoading ? (
        <Skeleton count={2} className="h-32" />
      ) : addresses?.length === 0 ? (
        <div className="text-center py-12 bg-paper-warm border border-mist">
          <MapPin size={36} className="mx-auto text-ash mb-3" />
          <p className="font-medium text-ink">No saved addresses</p>
          <p className="text-xs text-ash mt-1">Add an address to speed up checkout.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses?.map((addr) => (
            <div key={addr.id} className="bg-paper-warm border border-mist p-6 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs uppercase tracking-widest text-sand-dark">
                  {addr.label || 'Address'} {addr.is_default && '· Default'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(addr)}
                    className="text-ash hover:text-ink p-1"
                    aria-label="Edit address"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(addr.id)}
                    className="text-ash hover:text-danger p-1"
                    aria-label="Delete address"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-ink text-sm">{addr.full_name}</p>
              <p className="text-xs text-ash">{addr.line1} {addr.line2}</p>
              <p className="text-xs text-ash">{addr.city}, {addr.state} {addr.postal_code}</p>
              <p className="text-xs text-ash">Phone: {addr.phone}</p>
              {!addr.is_default && (
                <button
                  onClick={() => setDefaultMutation.mutate(addr.id)}
                  disabled={setDefaultMutation.isPending}
                  className="flex items-center gap-1.5 text-2xs uppercase tracking-widest font-semibold text-sand-dark hover:text-ink pt-1"
                >
                  <Star size={12} /> Set as Default
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Address' : 'Add New Address'}>
        <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="space-y-4">
          <Input label="Label (e.g. Home, Work)" {...register('label')} />
          <Input label="Full Name *" required {...register('fullName')} />
          <Input label="Phone Number *" required {...register('phone')} />
          <Input label="Street Address *" required {...register('line1')} />
          <Input label="Apartment, suite, etc." {...register('line2')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City *" required {...register('city')} />
            <Input label="State *" required {...register('state')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Postal Code *" required {...register('postalCode')} />
            <Input label="Country" defaultValue="United States" {...register('country')} />
          </div>

          <Button type="submit" variant="primary" loading={saveMutation.isPending} className="w-full mt-4">
            {editingId ? 'Update Address' : 'Save Address'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
