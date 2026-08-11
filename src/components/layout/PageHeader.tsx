interface PageHeaderProps {
  eyebrow: string
  title: string
  description?: string
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="border-b border-mist pb-6 mb-10">
      <span className="label-caps">{eyebrow}</span>
      <h1 className="editorial-heading text-3xl md:text-5xl mt-1">{title}</h1>
      {description && <p className="text-sm text-ash mt-3 max-w-2xl leading-relaxed">{description}</p>}
    </div>
  )
}
