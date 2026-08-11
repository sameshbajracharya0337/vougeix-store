import { useRouteError, isRouteErrorResponse } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'

export function RouteErrorBoundary() {
  const error = useRouteError()

  if (import.meta.env.DEV) {
    console.error('Route error:', error)
  }

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
    ? error.message
    : 'An unexpected error occurred'

  return (
    <div className="min-h-dvh flex items-center justify-center bg-paper px-4">
      <div className="max-w-md text-center">
        <AlertTriangle size={36} className="mx-auto text-danger mb-4" />
        <span className="label-caps">Something Went Wrong</span>
        <h1 className="editorial-heading text-3xl md:text-4xl mt-2">
          We hit an unexpected error
        </h1>
        <p className="text-sm text-ash mt-4 leading-relaxed">
          Sorry about that. Head back to the homepage, or reach out via our Contact page if the
          problem persists.
        </p>
        {import.meta.env.DEV && (
          <p className="text-xs text-ash mt-4 font-mono bg-paper-warm border border-mist p-3 text-left break-words">
            {message}
          </p>
        )}
        <div className="flex items-center justify-center gap-4 mt-8">
          <a href="/" className="btn-primary">Back to Home</a>
        </div>
      </div>
    </div>
  )
}
