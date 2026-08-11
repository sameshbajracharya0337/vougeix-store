import { PageHeader } from '@/components/layout/PageHeader'

export default function SizeGuidePage() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader
        eyebrow="Help"
        title="Size Guide"
        description="Measurements are in inches. For the best fit, compare these measurements against a garment you already own."
      />
      <div className="max-w-3xl space-y-8">
        <div className="overflow-x-auto border border-mist">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-ink bg-paper-warm">
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-xs">Size</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-xs">Bust / Chest</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-xs">Waist</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-xs">Hips</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ash">
              <tr><td className="py-3 px-4 font-semibold text-ink">XS</td><td className="py-3 px-4">32" - 34"</td><td className="py-3 px-4">24" - 26"</td><td className="py-3 px-4">34" - 36"</td></tr>
              <tr><td className="py-3 px-4 font-semibold text-ink">S</td><td className="py-3 px-4">34" - 36"</td><td className="py-3 px-4">26" - 28"</td><td className="py-3 px-4">36" - 38"</td></tr>
              <tr><td className="py-3 px-4 font-semibold text-ink">M</td><td className="py-3 px-4">36" - 38"</td><td className="py-3 px-4">28" - 30"</td><td className="py-3 px-4">38" - 40"</td></tr>
              <tr><td className="py-3 px-4 font-semibold text-ink">L</td><td className="py-3 px-4">38" - 40"</td><td className="py-3 px-4">30" - 32"</td><td className="py-3 px-4">40" - 42"</td></tr>
              <tr><td className="py-3 px-4 font-semibold text-ink">XL</td><td className="py-3 px-4">40" - 42"</td><td className="py-3 px-4">32" - 34"</td><td className="py-3 px-4">42" - 44"</td></tr>
            </tbody>
          </table>
        </div>

        <div className="bg-paper-warm p-6 text-sm text-ash space-y-2 border border-mist">
          <p className="font-semibold uppercase tracking-wider text-ink text-xs">How to Measure</p>
          <p><strong className="text-ink">Chest:</strong> Measure around the fullest part of your chest, keeping tape horizontal.</p>
          <p><strong className="text-ink">Waist:</strong> Measure around narrowest part (typically where body bends side to side).</p>
          <p><strong className="text-ink">Hips:</strong> Measure around fullest part of your hips with feet together.</p>
        </div>

        <p className="text-xs text-ash">
          Between sizes, or ordering footwear or accessories with different sizing? Each product page also has this
          chart on hand via the "Size Guide" link next to the size selector.
        </p>
      </div>
    </div>
  )
}
