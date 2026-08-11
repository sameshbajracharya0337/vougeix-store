import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { Input, Button } from '@/components/ui'

const schema = z.object({ email: z.string().email('Invalid email') })
type FormData = z.infer<typeof schema>

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setServerError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    if (error) { setServerError(error.message); return }
    setSent(true)
  }

  return (
    <div className="min-h-dvh bg-paper flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="font-display font-semibold text-2xl tracking-[0.15em] block mb-12 text-center">
          VOGUE.IX
        </Link>

        {sent ? (
          <div className="text-center">
            <h1 className="font-display text-2xl font-medium mb-3">Reset link sent</h1>
            <p className="text-sm text-ash mb-6">Check your email for a password reset link.</p>
            <Link to="/auth/login" className="text-sm text-sand-dark hover:underline">
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-3xl font-medium mb-2 text-center">Forgot password?</h1>
            <p className="text-sm text-ash text-center mb-8">
              Enter your email and we'll send you a reset link.
            </p>

            {serverError && (
              <div className="bg-danger-bg text-danger text-sm px-4 py-3 mb-6" role="alert">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
              <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
                Send Reset Link
              </Button>
            </form>

            <p className="text-center mt-6">
              <Link to="/auth/login" className="text-sm text-ash hover:text-sand-dark transition-colors">
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
