import type { ProductVariant } from '@/types/database'
import { cn } from '@/lib/utils'

interface VariantPickerProps {
  variants: ProductVariant[]
  selectedVariant: ProductVariant | null
  onSelectVariant: (variant: ProductVariant) => void
  onOpenSizeGuide?: () => void
}

export function VariantPicker({
  variants,
  selectedVariant,
  onSelectVariant,
  onOpenSizeGuide,
}: VariantPickerProps) {
  // Extract unique colors
  const colors = Array.from(
    new Map(variants.map((v) => [v.color_name, { name: v.color_name, hex: v.color_hex }])).values()
  )

  const activeColor = selectedVariant?.color_name ?? colors[0]?.name

  // Extract available sizes for selected color
  const sizesForColor = variants.filter((v) => v.color_name === activeColor)

  const handleColorChange = (colorName: string) => {
    const defaultForColor = variants.find((v) => v.color_name === colorName)
    if (defaultForColor) onSelectVariant(defaultForColor)
  }

  return (
    <div className="space-y-6">
      {/* Color Selection */}
      {colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="label-base">Color: <span className="text-ink font-semibold">{activeColor}</span></span>
          </div>
          <div className="flex items-center gap-3">
            {colors.map((c) => (
              <button
                key={c.name}
                onClick={() => handleColorChange(c.name)}
                title={c.name}
                className={cn(
                  'w-8 h-8 rounded-full p-0.5 border-2 transition-all duration-150',
                  activeColor === c.name ? 'border-ink scale-110' : 'border-transparent hover:border-mist'
                )}
              >
                <span
                  className="block w-full h-full rounded-full border border-mist"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="label-base">
            Size: <span className="text-ink font-semibold">{selectedVariant?.size || 'Select Size'}</span>
          </span>
          {onOpenSizeGuide && (
            <button
              onClick={onOpenSizeGuide}
              className="text-xs text-ash hover:text-sand-dark underline font-medium transition-colors"
            >
              Size Guide
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {sizesForColor.map((v) => {
            const isOutOfStock = v.stock_qty <= 0
            const isSelected = selectedVariant?.id === v.id

            return (
              <button
                key={v.id}
                disabled={isOutOfStock}
                onClick={() => onSelectVariant(v)}
                className={cn(
                  'py-3 border text-xs font-semibold uppercase tracking-wider transition-all duration-150 relative',
                  isSelected
                    ? 'border-ink bg-ink text-paper-pure'
                    : isOutOfStock
                    ? 'border-mist text-mist-dark bg-paper-warm opacity-50 cursor-not-allowed line-through'
                    : 'border-mist text-ink hover:border-ink hover:bg-paper-warm'
                )}
              >
                {v.size}
                {v.stock_qty > 0 && v.stock_qty <= 3 && !isSelected && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-warning" title="Low stock" />
                )}
              </button>
            )
          })}
        </div>
        {selectedVariant && selectedVariant.stock_qty > 0 && selectedVariant.stock_qty <= 3 && (
          <p className="mt-2 text-xs text-warning font-medium">
            Only {selectedVariant.stock_qty} left in stock — order soon.
          </p>
        )}
      </div>
    </div>
  )
}
