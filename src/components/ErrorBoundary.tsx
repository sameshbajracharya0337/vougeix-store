import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, info.componentStack)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-paper px-4">
          <div className="max-w-md text-center">
            <AlertTriangle size={36} className="mx-auto text-danger mb-4" />
            <span className="label-caps">Something Went Wrong</span>
            <h1 className="editorial-heading text-3xl md:text-4xl mt-2">
              We hit an unexpected error
            </h1>
            <p className="text-sm text-ash mt-4 leading-relaxed">
              Sorry about that. Try again, or head back to the homepage — if the problem persists,
              reach out via our Contact page.
            </p>
            <div className="flex items-center justify-center gap-4 mt-8">
              <button onClick={this.handleRetry} className="btn-primary">
                Try Again
              </button>
              <a href="/" className="btn-secondary">
                Back to Home
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
