import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Category } from '@/types/database'
import { Button, Input, Modal, Select, Skeleton } from '@/components/ui'
import { useForm } from 'react-hook-form'
import { slugify } from '@/lib/utils'

interface CategoryFormValues {
  name: string
  slug: string
  imageUrl: string
  parentId: string
}

export default function AdminCategories() {
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories').select('*').order('sort_order')
      if (error) throw error
      return (data as Category[]) ?? []
    },
  })

  const topLevel = categories?.filter((c) => !c.parent_id) ?? []
  const childrenOf = (parentId: string) => categories?.filter((c) => c.parent_id === parentId) ?? []

  const { register, handleSubmit, reset, setValue } = useForm<CategoryFormValues>({
    defaultValues: { parentId: '' },
  })

  const createMutation = useMutation({
    mutationFn: async (values: CategoryFormValues) => {
      const { error } = await (supabase.from('categories') as any).insert({
        name: values.name,
        slug: values.slug || slugify(values.name),
        image_url: values.imageUrl || null,
        parent_id: values.parentId || null,
        sort_order: (categories?.length ?? 0) + 1,
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      setModalOpen(false)
      reset()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
    },
    onMutate: () => setDeleteError(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    },
    onError: (_err: unknown, id: string) => {
      const category = categories?.find((c) => c.id === id)
      const hasChildren = categories?.some((c) => c.parent_id === id)
      if (hasChildren) {
        setDeleteError(`Can't delete "${category?.name}" — it still has subcategories. Delete those first.`)
      } else {
        setDeleteError(`Can't delete "${category?.name}" — it still has products assigned to it. Move or remove those products first.`)
      }
    },
  })

  const renderRow = (cat: Category, isChild: boolean) => (
    <div key={cat.id} className={`p-4 flex items-center justify-between text-sm ${isChild ? 'pl-16 bg-paper-pure/50' : ''}`}>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-mist overflow-hidden shrink-0">
          {cat.image_url && <img src={cat.image_url} alt="" className="w-full h-full object-cover" />}
        </div>
        <div>
          <h4 className="font-semibold text-ink">{isChild ? '— ' : ''}{cat.name}</h4>
          <p className="text-xs text-ash font-mono">slug: /{cat.slug}</p>
        </div>
      </div>

      <button
        onClick={() => deleteMutation.mutate(cat.id)}
        className="text-ash hover:text-danger p-2"
        aria-label={`Delete ${cat.name}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-mist pb-4">
        <div>
          <h1 className="editorial-heading text-3xl font-medium">Category Management</h1>
          <p className="text-xs text-ash mt-1">Organize parent and child store navigation.</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
          New Category
        </Button>
      </div>

      {deleteError && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4" role="alert">
          {deleteError}
        </div>
      )}

      {isLoading ? (
        <Skeleton count={4} className="h-16" />
      ) : (
        <div className="bg-paper-warm border border-mist divide-y divide-mist">
          {topLevel.map((cat) => (
            <div key={cat.id} className="divide-y divide-mist/60">
              {renderRow(cat, false)}
              {childrenOf(cat.id).map((child) => renderRow(child, true))}
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Category">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input
            label="Category Name *"
            required
            {...register('name')}
            onChange={(e) => {
              setValue('name', e.target.value)
              setValue('slug', slugify(e.target.value))
            }}
          />
          <Input label="URL Slug *" required {...register('slug')} />
          <Select
            label="Parent Category"
            options={[
              { value: '', label: '— Top Level —' },
              ...topLevel.map((c) => ({ value: c.id, label: c.name })),
            ]}
            {...register('parentId')}
          />
          <Input label="Banner Image URL" placeholder="https://images.unsplash.com/..." {...register('imageUrl')} />

          <Button type="submit" variant="primary" loading={createMutation.isPending} className="w-full mt-4">
            Create Category
          </Button>
        </form>
      </Modal>
    </div>
  )
}
