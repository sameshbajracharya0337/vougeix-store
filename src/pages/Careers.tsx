import { PageHeader } from '@/components/layout/PageHeader'
import { Mail, MapPin } from 'lucide-react'

const VALUES = [
  { title: 'Craft over speed', body: 'We would rather ship something considered than something fast.' },
  { title: 'Small, senior team', body: 'Everyone here owns real outcomes, not just tasks.' },
  { title: 'Direct feedback', body: 'We tell each other what we actually think, kindly and early.' },
]

export default function Careers() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Company"
        title="Careers"
        description="We're a small team building a fashion brand we'd want to shop from ourselves."
      />
      <div className="max-w-3xl space-y-10">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {VALUES.map((v) => (
            <div key={v.title} className="border border-mist p-6 space-y-2">
              <h3 className="font-display text-base font-medium text-ink">{v.title}</h3>
              <p className="text-xs text-ash leading-relaxed">{v.body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-3 text-sm text-ash leading-relaxed">
          <h2 className="font-display text-xl font-medium text-ink">Open Roles</h2>
          <p>
            We don't have any open positions listed right now, but we're always happy to hear from people who care
            about thoughtful, well-made products. If that's you, send us a note.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <a
              href="mailto:careers@vogueix.example"
              className="inline-flex items-center gap-2 font-semibold text-ink hover:text-sand-dark transition-colors"
            >
              <Mail size={16} /> careers@vogueix.example
            </a>
            <span className="inline-flex items-center gap-2 text-ash">
              <MapPin size={16} /> Remote-friendly, HQ in Kathmandu
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}
