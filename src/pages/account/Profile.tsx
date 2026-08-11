import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useAuthContext } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Input, Button } from '@/components/ui'
import { User, Phone, Mail } from 'lucide-react'

interface ProfileFormValues {
  fullName: string
  phone: string
}

export default function AccountProfile() {
  const { user, profile } = useAuthContext()
  const [success, setSuccess] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<ProfileFormValues>()

  useEffect(() => {
    if (profile) {
      setValue('fullName', profile.full_name || '')
      setValue('phone', profile.phone || '')
    }
  }, [profile, setValue])

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return
    setSuccess(false)
    setServerError(null)

    const { error } = await (supabase.from('profiles') as any)
      .update({
        full_name: values.fullName,
        phone: values.phone,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (error) {
      setServerError(error.message)
      return
    }
    setSuccess(true)
  }

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8">
      <div className="border-b border-mist pb-4">
        <span className="label-caps">Account</span>
        <h1 className="editorial-heading text-3xl mt-1">Personal Details</h1>
      </div>

      {success && (
        <div className="bg-success-bg border border-success/20 text-success text-sm p-4">
          Profile updated successfully.
        </div>
      )}

      {serverError && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-paper-warm border border-mist p-8">
        <div className="space-y-4">
          <div>
            <label className="label-base">Email Address (Read-only)</label>
            <div className="flex items-center gap-3 input-base bg-mist/50 text-ash cursor-not-allowed">
              <Mail size={16} />
              <span>{user?.email}</span>
            </div>
          </div>

          <div>
            <label className="label-base">Full Name</label>
            <Input
              leftIcon={<User size={16} />}
              {...register('fullName')}
              placeholder="e.g. Jane Doe"
            />
          </div>

          <div>
            <label className="label-base">Phone Number</label>
            <Input
              leftIcon={<Phone size={16} />}
              {...register('phone')}
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>

        <Button type="submit" variant="primary" loading={isSubmitting}>
          Save Changes
        </Button>
      </form>
    </div>
  )
}
