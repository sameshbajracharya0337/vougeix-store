import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, MapPin, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Input, Textarea, Button } from '@/components/ui'

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormValues = z.infer<typeof contactSchema>

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema) })

  const onSubmit = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    setIsSubmitting(false)
    setSubmitted(true)
    reset()
  }

  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Help"
        title="Contact Us"
        description="Have a question about an order, a product, or anything else? We'd love to hear from you."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 max-w-5xl">
        <div className="lg:col-span-2">
          {submitted ? (
            <div className="bg-paper-warm border border-mist p-8 flex items-start gap-4">
              <CheckCircle2 size={24} className="text-success shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-medium text-ink">Message sent</h3>
                <p className="text-sm text-ash mt-1">
                  Thanks for reaching out — we'll get back to you within 1–2 business days.
                </p>
                <Button variant="secondary" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Name *" error={errors.name?.message} {...register('name')} />
                <Input label="Email *" type="email" error={errors.email?.message} {...register('email')} />
              </div>
              <Input label="Subject *" error={errors.subject?.message} {...register('subject')} />
              <Textarea
                label="Message *"
                rows={6}
                error={errors.message?.message}
                placeholder="How can we help?"
                {...register('message')}
              />
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Send Message
              </Button>
            </form>
          )}
        </div>

        <div className="space-y-6 text-sm text-ash">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-ink uppercase tracking-wider text-xs">Email</h3>
            <a href="mailto:support@vogueix.example" className="inline-flex items-center gap-2 hover:text-ink transition-colors">
              <Mail size={16} /> support@vogueix.example
            </a>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-ink uppercase tracking-wider text-xs">Studio</h3>
            <p className="inline-flex items-center gap-2">
              <MapPin size={16} className="shrink-0" /> Kathmandu, Nepal
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-ink uppercase tracking-wider text-xs">Response Time</h3>
            <p>We typically reply within 1–2 business days.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
