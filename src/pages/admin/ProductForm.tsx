import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { Plus, Trash2, Upload, ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Category, Gender } from '@/types/database'
import { Input, Button, Textarea, Select } from '@/components/ui'
import { slugify } from '@/lib/utils'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

interface VariantInput {
  size: string
  colorName: string
  colorHex: string
  sku: string
  stockQty: number
}

interface ProductFormValues {
  name: string
  slug: string
  description: string
  categoryId: string
  brand: string
  gender: Gender
  material: string
  careInstructions: string
  basePrice: number
  compareAtPrice?: number
  isActive: boolean
  isFeatured: boolean
}

export default function AdminProductForm() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEditing = !!id
  const [variants, setVariants] = useState<VariantInput[]>([
    { size: 'M', colorName: 'Midnight Black', colorHex: '#0f0f0f', sku: 'SKU-001', stockQty: 10 },
  ])
  const [uploadingImage, setUploadingImage] = useState(false)
  const [images, setImages] = useState<{ path: string; alt: string }[]>([])
  const [serverError, setServerError] = useState<string | null>(null)

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('sort_order')
      return (data as Category[]) ?? []
    },
  })

  const { register, handleSubmit, setValue, watch } = useForm<ProductFormValues>({
    defaultValues: {
      gender: 'unisex',
      isActive: true,
      isFeatured: false,
    },
  })

  // Auto-generate slug when name changes
  const nameValue = watch('name')
  useDocumentTitle(isEditing ? `Admin · Edit ${nameValue || 'Product'}` : 'Admin · New Product')

  useEffect(() => {
    if (!isEditing && nameValue) {
      setValue('slug', slugify(nameValue))
    }
  }, [nameValue, isEditing, setValue])

  // Load product data if editing
  useEffect(() => {
    if (isEditing && id) {
      (supabase.from('products') as any)
        .select('*, variants:product_variants(*), images:product_images(*)')
        .eq('id', id)
        .single()
        .then(({ data }: any) => {
          if (data) {
            setValue('name', data.name)
            setValue('slug', data.slug)
            setValue('description', data.description || '')
            setValue('categoryId', data.category_id)
            setValue('brand', data.brand || '')
            setValue('gender', data.gender)
            setValue('material', data.material || '')
            setValue('careInstructions', data.care_instructions || '')
            setValue('basePrice', data.base_price)
            setValue('compareAtPrice', data.compare_at_price || undefined)
            setValue('isActive', data.is_active)
            setValue('isFeatured', data.is_featured)

            if (data.variants && data.variants.length > 0) {
              setVariants(
                data.variants.map((v: { size: string; color_name: string; color_hex: string; sku: string; stock_qty: number }) => ({
                  size: v.size,
                  colorName: v.color_name,
                  colorHex: v.color_hex,
                  sku: v.sku,
                  stockQty: v.stock_qty,
                }))
              )
            }
            if (data.images && data.images.length > 0) {
              setImages(data.images.map((i: { storage_path: string; alt_text: string }) => ({ path: i.storage_path, alt: i.alt_text })))
            }
          }
        })
    }
  }, [id, isEditing, setValue])

  // Image Upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)

    try {
      const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      setImages((prev) => [...prev, { path: fileName, alt: file.name }])
    } catch (err: unknown) {
      const e = err as Error
      setServerError(e.message || 'Image upload failed.')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      { size: 'S', colorName: 'Midnight Black', colorHex: '#0f0f0f', sku: `SKU-${Date.now().toString().slice(-4)}`, stockQty: 5 },
    ])
  }

  const handleRemoveVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx))
  }

  const onSubmit = async (values: ProductFormValues) => {
    setServerError(null)

    try {
      // 1. Insert/Update Product
      let productId = id

      if (isEditing && id) {
        const { error } = await (supabase.from('products') as any)
          .update({
            name: values.name,
            slug: values.slug,
            description: values.description,
            category_id: values.categoryId,
            brand: values.brand,
            gender: values.gender,
            material: values.material,
            care_instructions: values.careInstructions,
            base_price: values.basePrice,
            compare_at_price: values.compareAtPrice || null,
            is_active: values.isActive,
            is_featured: values.isFeatured,
          })
          .eq('id', id)

        if (error) throw error
      } else {
        const { data: newProd, error } = await (supabase.from('products') as any)
          .insert({
            name: values.name,
            slug: values.slug,
            description: values.description,
            category_id: values.categoryId,
            brand: values.brand,
            gender: values.gender,
            material: values.material,
            care_instructions: values.careInstructions,
            base_price: values.basePrice,
            compare_at_price: values.compareAtPrice || null,
            is_active: values.isActive,
            is_featured: values.isFeatured,
          })
          .select('id')
          .single()

        if (error || !newProd) throw error
        productId = newProd.id
      }

      if (!productId) throw new Error('Product ID missing')

      // 2. Manage Variants (Upsert)
      const variantRows = variants.map((v) => ({
        product_id: productId,
        size: v.size,
        color_name: v.colorName,
        color_hex: v.colorHex,
        sku: v.sku,
        stock_qty: v.stockQty,
      }))

      if (isEditing) {
        await supabase.from('product_variants').delete().eq('product_id', productId)
      }
      const { error: varError } = await (supabase.from('product_variants') as any).insert(variantRows)
      if (varError) throw varError

      // 3. Manage Images
      if (images.length > 0) {
        const imgRows = images.map((img, idx) => ({
          product_id: productId,
          storage_path: img.path,
          alt_text: img.alt || values.name,
          sort_order: idx + 1,
          is_primary: idx === 0,
        }))

        if (isEditing) {
          await supabase.from('product_images').delete().eq('product_id', productId)
        }
        await (supabase.from('product_images') as any).insert(imgRows)
      }

      navigate('/admin/products')
    } catch (err: unknown) {
      const e = err as Error
      setServerError(e.message || 'Failed to save product.')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between border-b border-mist pb-4">
        <div>
          <Link to="/admin/products" className="text-xs uppercase tracking-widest text-ash hover:text-ink font-semibold flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Products
          </Link>
          <h1 className="editorial-heading text-3xl mt-1">
            {isEditing ? 'Edit Product' : 'Create New Product'}
          </h1>
        </div>
      </div>

      {serverError && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4">{serverError}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Main Details */}
        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <h3 className="font-display text-lg font-medium border-b border-mist pb-2">Basic Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Product Name *" required {...register('name')} />
            <Input label="Slug *" required {...register('slug')} />

            <Select
              label="Category *"
              options={categories?.map((c) => ({ value: c.id, label: c.name })) || []}
              {...register('categoryId')}
            />

            <Select
              label="Gender *"
              options={[
                { value: 'women', label: 'Women' },
                { value: 'men', label: 'Men' },
                { value: 'unisex', label: 'Unisex' },
                { value: 'kids', label: 'Kids' },
              ]}
              {...register('gender')}
            />

            <Input label="Brand" placeholder="VOGUE.IX" {...register('brand')} />
            <Input label="Base Price ($) *" type="number" step="0.01" required {...register('basePrice', { valueAsNumber: true })} />
            <Input label="Compare At Price ($)" type="number" step="0.01" {...register('compareAtPrice', { valueAsNumber: true })} />
          </div>

          <Textarea label="Description" rows={3} {...register('description')} />
          <Input label="Material Composition" placeholder="100% Mulberry Silk" {...register('material')} />
          <Input label="Care Instructions" placeholder="Dry clean only" {...register('careInstructions')} />
        </div>

        {/* Variants Section */}
        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-mist pb-2">
            <h3 className="font-display text-lg font-medium">Product Variants (Sizes & Colors)</h3>
            <Button type="button" variant="secondary" size="sm" onClick={handleAddVariant} leftIcon={<Plus size={14} />}>
              Add Variant
            </Button>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-paper-pure p-3 border border-mist">
                <input
                  type="text"
                  placeholder="Size (e.g. M)"
                  value={v.size}
                  onChange={(e) => {
                    const val = e.target.value
                    setVariants((prev) => prev.map((item, i) => (i === idx ? { ...item, size: val } : item)))
                  }}
                  className="input-base w-20 text-xs"
                />
                <input
                  type="text"
                  placeholder="Color Name"
                  value={v.colorName}
                  onChange={(e) => {
                    const val = e.target.value
                    setVariants((prev) => prev.map((item, i) => (i === idx ? { ...item, colorName: val } : item)))
                  }}
                  className="input-base flex-1 text-xs"
                />
                <input
                  type="color"
                  value={v.colorHex}
                  onChange={(e) => {
                    const val = e.target.value
                    setVariants((prev) => prev.map((item, i) => (i === idx ? { ...item, colorHex: val } : item)))
                  }}
                  className="w-10 h-9 p-0.5 border border-mist cursor-pointer"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) => {
                    const val = e.target.value
                    setVariants((prev) => prev.map((item, i) => (i === idx ? { ...item, sku: val } : item)))
                  }}
                  className="input-base w-32 text-xs"
                />
                <input
                  type="number"
                  placeholder="Stock Qty"
                  value={v.stockQty}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0
                    setVariants((prev) => prev.map((item, i) => (i === idx ? { ...item, stockQty: val } : item)))
                  }}
                  className="input-base w-24 text-xs"
                />
                <button type="button" onClick={() => handleRemoveVariant(idx)} className="text-ash hover:text-danger p-2">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Product Images Upload */}
        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <h3 className="font-display text-lg font-medium border-b border-mist pb-2">Product Images</h3>
          <div className="flex items-center gap-4">
            <label className="btn-secondary btn-sm cursor-pointer inline-flex items-center gap-2">
              <Upload size={14} /> Upload Image File
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
            </label>
            {uploadingImage && <span className="text-xs text-ash">Uploading to Supabase Storage…</span>}
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 pt-3">
            {images.map((img, idx) => (
              <div key={idx} className="relative aspect-product bg-mist border border-mist group overflow-hidden">
                <img src={img.path.startsWith('http') ? img.path : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/product-images/${img.path}`} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 p-1 bg-ink text-paper-pure opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full">
          {isEditing ? 'Save Product Changes' : 'Publish Product'}
        </Button>
      </form>
    </div>
  )
}
