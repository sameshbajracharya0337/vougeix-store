import { PageHeader } from '@/components/layout/PageHeader'
import { Leaf, Recycle, Droplets } from 'lucide-react'

const PILLARS = [
  {
    icon: Leaf,
    title: 'Considered Materials',
    body: 'We favor natural and low-impact fibers — organic cotton, responsibly sourced silk and wool, and recycled synthetics where performance demands it.',
  },
  {
    icon: Recycle,
    title: 'Built to Last',
    body: "Durability is a sustainability strategy. Garments engineered to last years outperform 'eco' pieces that fall apart after a few washes.",
  },
  {
    icon: Droplets,
    title: 'Responsible Production',
    body: 'We work with a small number of manufacturing partners we can actually visit, audit, and hold to fair labor and reduced-waste standards.',
  },
]

export default function Sustainability() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Company"
        title="Sustainability"
        description="We're early in this work, and we'd rather be honest about that than make claims we can't back up."
      />
      <div className="max-w-3xl space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {PILLARS.map((p) => (
            <div key={p.title} className="bg-paper-warm border border-mist p-6 space-y-3">
              <p.icon size={22} className="text-sand-dark" />
              <h3 className="font-display text-base font-medium text-ink">{p.title}</h3>
              <p className="text-xs text-ash leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
        <section className="space-y-3 text-sm text-ash leading-relaxed">
          <h2 className="font-display text-xl font-medium text-ink">A Work in Progress</h2>
          <p>
            Fashion's supply chain is complex, and no brand our size can claim to have it fully solved. What we can
            promise is transparency about where we are: we publish our material choices on every product page, we
            work with a limited set of vetted manufacturing partners, and we measure our progress every year rather
            than making a single announcement and moving on.
          </p>
        </section>
      </div>
    </div>
  )
}
