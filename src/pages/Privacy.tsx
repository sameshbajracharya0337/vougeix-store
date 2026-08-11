import { PageHeader } from '@/components/layout/PageHeader'

const SECTIONS = [
  {
    title: 'Information We Collect',
    body: 'When you create an account, place an order, or contact us, we collect information such as your name, email address, shipping address, phone number, and order history. We do not collect or store full payment card details on our servers.',
  },
  {
    title: 'How We Use Your Information',
    body: 'We use your information to process orders, provide customer support, personalize your shopping experience, and — where you have opted in — send you updates about new arrivals and promotions.',
  },
  {
    title: 'Sharing Your Information',
    body: 'We do not sell your personal information. We share data only with service providers who help us operate the store (such as payment processing and shipping), and only to the extent necessary for them to perform those services.',
  },
  {
    title: 'Cookies',
    body: 'We use cookies to keep you signed in, remember items in your cart, and understand how the site is used. See our Cookie Policy for details.',
  },
  {
    title: 'Your Choices',
    body: 'You can review and update your account information at any time from your account settings, and you can request deletion of your account by contacting us.',
  },
  {
    title: 'Contact Us',
    body: 'If you have questions about this policy, reach out via our Contact page.',
  },
]

export default function Privacy() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader eyebrow="Legal" title="Privacy Policy" description="Last updated August 2026." />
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
