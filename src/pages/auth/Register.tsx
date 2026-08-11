import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { Input, Button } from '@/components/ui'

const schema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function Register() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.fullName },
      },
    })
    if (error) {
      setServerError(error.message)
      return
    }
    setSuccess(true)
  }

  if (success) {
    return (
      <div className="min-h-dvh bg-paper flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <Link to="/" className="font-display font-semibold text-2xl tracking-[0.15em] block mb-12">
            VOGUE.IX
          </Link>
          <div className="w-16 h-16 rounded-full bg-success-bg flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2d7a4f" strokeWidth="2">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-medium mb-3">Check your inbox</h1>
          <p className="text-sm text-ash mb-6">
            We sent a confirmation link to your email. Click it to activate your account.
          </p>
          <Link to="/auth/login" className="btn-primary inline-flex">Sign In</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-paper flex">
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop"
          alt="Fashion editorial — curated wardrobe flatlay"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-ink/25" />
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-12">
        <div className="w-full max-w-md mx-auto">
          <Link to="/" className="font-display font-semibold text-2xl tracking-[0.15em] block mb-12">
            VOGUE.IX
          </Link>

          <h1 className="font-display text-3xl font-medium mb-2">Create account</h1>
          <p className="text-sm text-ash mb-8">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-sand-dark hover:underline font-medium">
              Sign in
            </Link>
          </p>

          {serverError && (
            <div className="bg-danger-bg border border-danger/20 text-danger text-sm px-4 py-3 mb-6" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Full Name"
              type="text"
              autoComplete="name"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              helperText="Minimum 8 characters"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button
              id="register-submit"
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full mt-2"
            >
              Create Account
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
