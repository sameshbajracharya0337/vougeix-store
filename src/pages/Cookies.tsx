import { PageHeader } from '@/components/layout/PageHeader'

const COOKIE_TYPES = [
  {
    title: 'Essential Cookies',
    body: 'Required for the site to function — keeping you signed in, remembering your cart, and securing checkout. These cannot be disabled.',
  },
  {
    title: 'Preference Cookies',
    body: 'Remember choices like your last viewed catalog filters so your experience feels consistent across visits.',
  },
  {
    title: 'Analytics Cookies',
    body: 'Help us understand how the site is used in aggregate, so we can improve navigation, page speed, and product discovery.',
  },
]

export default function Cookies() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader eyebrow="Legal" title="Cookie Policy" description="Last updated August 2026." />
      <div className="max-w-3xl space-y-8 text-sm text-ash leading-relaxed">
        <p>
          Cookies are small text files stored on your device that help our site function and help us understand how
          it's used. Here's what we use them for:
        </p>
        {COOKIE_TYPES.map((c) => (
          <section key={c.title} className="space-y-2">
            <h2 className="font-display text-lg font-medium text-ink">{c.title}</h2>
            <p>{c.body}</p>
          </section>
        ))}
        <section className="space-y-2">
          <h2 className="font-display text-lg font-medium text-ink">Managing Cookies</h2>
          <p>
            Most browsers let you control cookies through their settings. Disabling essential cookies may prevent
            core features like sign-in and checkout from working correctly.
          </p>
        </section>
      </div>
    </div>
  )
}
