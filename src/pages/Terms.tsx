import { PageHeader } from '@/components/layout/PageHeader'

const SECTIONS = [
  {
    title: 'Acceptance of Terms',
    body: 'By accessing or using VOGUE.IX, you agree to be bound by these Terms of Service. If you do not agree, please do not use the site.',
  },
  {
    title: 'Orders & Payment',
    body: 'All orders are subject to acceptance and availability. Prices are listed in USD and may change without notice, though a price change never affects an order already placed. Available payment methods are shown at checkout.',
  },
  {
    title: 'Shipping',
    body: 'Estimated delivery times are provided at checkout and are not guaranteed. Risk of loss passes to you upon delivery to the shipping address provided.',
  },
  {
    title: 'Cancellations & Returns',
    body: 'Orders can be cancelled from your account while still pending or confirmed. Delivered orders may be eligible for a return request, subject to review — see our Shipping & Returns page for details.',
  },
  {
    title: 'Account Responsibility',
    body: 'You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account.',
  },
  {
    title: 'Limitation of Liability',
    body: 'VOGUE.IX is provided on an "as is" basis. To the fullest extent permitted by law, we are not liable for indirect or consequential damages arising from your use of the site.',
  },
  {
    title: 'Changes to These Terms',
    body: 'We may update these terms from time to time. Continued use of the site after changes are posted constitutes acceptance of the revised terms.',
  },
]

export default function Terms() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader eyebrow="Legal" title="Terms of Service" description="Last updated August 2026." />
      <div className="max-w-3xl space-y-8 text-sm text-ash leading-relaxed">
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-2">
            <h2 className="font-display text-lg font-medium text-ink">{s.title}</h2>
            <p>{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
