import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { Input, Button } from '@/components/ui'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
type FormData = z.infer<typeof schema>

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    const { error } = await supabase.auth.signInWithPassword(data)
    if (error) {
      setServerError(error.message)
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <div className="min-h-dvh bg-paper flex">
      {/* Left panel — editorial image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&auto=format&fit=crop"
          alt="Fashion editorial — model in minimalist outfit"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-ink/30" />
        <div className="absolute bottom-12 left-12 text-paper-pure">
          <p className="font-display text-4xl font-medium italic">The Edit.</p>
          <p className="text-sm mt-2 text-paper-warm/80 tracking-wide">New season, now arriving.</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-24 py-12">
        <div className="w-full max-w-md mx-auto">
          <Link to="/" className="font-display font-semibold text-2xl tracking-[0.15em] block mb-12">
            VOGUE.IX
          </Link>

          <h1 className="font-display text-3xl font-medium mb-2">Welcome back</h1>
          <p className="text-sm text-ash mb-8">
            Don't have an account?{' '}
            <Link to="/auth/register" className="text-sand-dark hover:underline font-medium">
              Create one
            </Link>
          </p>

          {serverError && (
            <div className="bg-danger-bg border border-danger/20 text-danger text-sm px-4 py-3 mb-6" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="text-right mt-1.5">
                <Link to="/auth/forgot-password" className="text-xs text-ash hover:text-sand-dark transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button
              id="login-submit"
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full mt-2"
            >
              Sign In
            </Button>
          </form>

          <p className="text-xs text-ash text-center mt-8">
            By signing in, you agree to our{' '}
            <Link to="/terms" className="hover:underline">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}
