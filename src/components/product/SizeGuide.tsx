import { Modal } from '@/components/ui'

interface SizeGuideProps {
  open: boolean
  onClose: () => void
}

export function SizeGuide({ open, onClose }: SizeGuideProps) {
  return (
    <Modal open={open} onClose={onClose} title="Size Guide" size="lg">
      <div className="space-y-6">
        <p className="text-sm text-ash leading-relaxed">
          Measurements are in inches. For the best fit, compare these measurements against a garment you already own.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-ink">
                <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-xs">Size</th>
                <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-xs">Bust / Chest</th>
                <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-xs">Waist</th>
                <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-xs">Hips</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ash">
              <tr><td className="py-3 px-3 font-semibold text-ink">XS</td><td className="py-3 px-3">32" - 34"</td><td className="py-3 px-3">24" - 26"</td><td className="py-3 px-3">34" - 36"</td></tr>
              <tr><td className="py-3 px-3 font-semibold text-ink">S</td><td className="py-3 px-3">34" - 36"</td><td className="py-3 px-3">26" - 28"</td><td className="py-3 px-3">36" - 38"</td></tr>
              <tr><td className="py-3 px-3 font-semibold text-ink">M</td><td className="py-3 px-3">36" - 38"</td><td className="py-3 px-3">28" - 30"</td><td className="py-3 px-3">38" - 40"</td></tr>
              <tr><td className="py-3 px-3 font-semibold text-ink">L</td><td className="py-3 px-3">38" - 40"</td><td className="py-3 px-3">30" - 32"</td><td className="py-3 px-3">40" - 42"</td></tr>
              <tr><td className="py-3 px-3 font-semibold text-ink">XL</td><td className="py-3 px-3">40" - 42"</td><td className="py-3 px-3">32" - 34"</td><td className="py-3 px-3">42" - 44"</td></tr>
            </tbody>
          </table>
        </div>

        <div className="bg-paper-warm p-4 text-xs text-ash space-y-1.5 border border-mist">
          <p className="font-semibold uppercase tracking-wider text-ink">How to Measure:</p>
          <p><strong className="text-ink">Chest:</strong> Measure around the fullest part of your chest, keeping tape horizontal.</p>
          <p><strong className="text-ink">Waist:</strong> Measure around narrowest part (typically where body bends side to side).</p>
          <p><strong className="text-ink">Hips:</strong> Measure around fullest part of your hips with feet together.</p>
        </div>
      </div>
    </Modal>
  )
}
