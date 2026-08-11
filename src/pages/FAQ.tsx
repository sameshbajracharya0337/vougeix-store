import { PageHeader } from '@/components/layout/PageHeader'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'How long does shipping take?',
    a: 'Most orders arrive within 5–7 business days. You\'ll receive tracking details and status updates from your Order History page as your order moves through fulfillment.',
  },
  {
    q: 'Is shipping free?',
    a: 'Yes — orders over $150 ship free. Orders below that threshold have a flat shipping fee shown at checkout before you pay.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Cash on Delivery, Direct Bank Transfer, Credit/Debit Card, and PayPal. You can choose your preferred method on the checkout page.',
  },
  {
    q: 'Can I cancel my order?',
    a: 'Yes, as long as it\'s still Pending or Confirmed. Go to Account → My Orders → select the order, and click "Cancel Order."',
  },
  {
    q: 'How do returns work?',
    a: 'Once an order is marked Delivered, you can request a return from the order detail page. Our team reviews the request and will follow up with next steps.',
  },
  {
    q: 'How do I know what size to order?',
    a: 'Check our Size Guide for detailed measurements by size. Each product page also links directly to the size chart.',
  },
  {
    q: 'Do you offer international shipping?',
    a: 'We currently ship within the countries listed at checkout. If your country isn\'t available, reach out via our Contact page and we\'ll let you know if that changes.',
  },
  {
    q: 'How do I track an existing order?',
    a: 'Sign in and go to Account → My Orders. Each order has a live status timeline showing exactly where it is in fulfillment.',
  },
]

export default function FAQ() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Help"
        title="Frequently Asked Questions"
        description="Answers to the questions we hear most. Can't find what you're looking for? Reach out on our Contact page."
      />
      <div className="max-w-3xl divide-y divide-mist border-t border-b border-mist">
        {FAQS.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
              <span className="font-display text-base font-medium text-ink">{item.q}</span>
              <ChevronDown size={18} className="text-ash shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="text-sm text-ash leading-relaxed mt-3">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
