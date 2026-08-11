import { PageHeader } from '@/components/layout/PageHeader'
import { Mail } from 'lucide-react'

export default function Press() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Company"
        title="Press"
        description="Resources and contact information for editors, writers, and press partners."
      />
      <div className="max-w-3xl space-y-10 text-sm text-ash leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">Media Inquiries</h2>
          <p>
            For interview requests, product loans, or press samples, reach out to our media team directly. We
            typically respond within two business days.
          </p>
          <a
            href="mailto:press@vogueix.example"
            className="inline-flex items-center gap-2 font-semibold text-ink hover:text-sand-dark transition-colors"
          >
            <Mail size={16} /> press@vogueix.example
          </a>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">Brand Assets</h2>
          <p>
            Logo files, product photography, and founder headshots are available on request for approved press use.
            Please include your publication name and the intended context in your inquiry.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">In the News</h2>
          <p className="text-ash italic">
            We're a young brand — check back here as press coverage rolls in.
          </p>
        </section>
      </div>
    </div>
  )
}
