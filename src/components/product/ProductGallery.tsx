import { useState } from 'react'
import type { ProductImage } from '@/types/database'
import { getImageUrl, cn } from '@/lib/utils'

interface ProductGalleryProps {
  images: ProductImage[]
  selectedColor?: string | null
}

export function ProductGallery({ images, selectedColor }: ProductGalleryProps) {
  // Filter images by selected color if available, else fallback to all images
  const filteredImages = selectedColor
    ? images.filter((img) => !img.color_name || img.color_name === selectedColor)
    : images

  const displayImages = filteredImages.length > 0 ? filteredImages : images
  const [selectedIndex, setSelectedIndex] = useState(0)

  const activeImage = displayImages[selectedIndex] ?? displayImages[0]

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto no-scrollbar shrink-0">
          {displayImages.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => setSelectedIndex(idx)}
              className={cn(
                'w-16 h-20 md:w-20 md:h-26 shrink-0 bg-mist overflow-hidden border transition-all duration-200',
                selectedIndex === idx ? 'border-ink opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
              )}
            >
              <img
                src={getImageUrl(img.storage_path)}
                alt={img.alt_text}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Image */}
      <div className="flex-1 aspect-product bg-mist overflow-hidden relative group">
        {activeImage ? (
          <img
            src={getImageUrl(activeImage.storage_path)}
            alt={activeImage.alt_text}
            className="w-full h-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ash uppercase text-xs">
            No Image
          </div>
        )}
      </div>
    </div>
  )
}
