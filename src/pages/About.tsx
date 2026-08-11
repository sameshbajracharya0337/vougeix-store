import { PageHeader } from '@/components/layout/PageHeader'

export default function About() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Company"
        title="About VOGUE.IX"
        description="Curated fashion for the discerning wardrobe. Editorial pieces, timeless essentials, and thoughtful design — delivered to your door."
      />
      <div className="max-w-3xl space-y-10 text-sm text-ash leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">Our Story</h2>
          <p>
            VOGUE.IX began with a simple frustration: too much of what passes for contemporary fashion is
            disposable by design. We wanted to build a wardrobe brand around the opposite idea — pieces cut from
            considered fabrics, finished with real attention, and built to outlast a season.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">What We Believe</h2>
          <p>
            Fewer, better things. Every product in our catalog is chosen for its construction, its materials,
            and its ability to work across a wardrobe rather than around a single trend. We'd rather sell you one
            coat you wear for five years than five you replace every year.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-display text-xl font-medium text-ink">Where We're Headed</h2>
          <p>
            We're a small, independent team building slowly and deliberately. As we grow, our commitment stays the
            same: honest pricing, transparent sourcing, and a shopping experience that respects your time and your
            closet.
          </p>
        </section>
      </div>
    </div>
  )
}
