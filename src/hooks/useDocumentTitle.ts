import { useEffect } from 'react'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — VOGUE.IX` : 'VOGUE.IX — Curated Fashion & Apparel'
  }, [title])
}
