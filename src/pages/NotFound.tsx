import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'

export default function NotFound() {
  return (
    <div className="container-page py-24 md:py-32 text-center">
      <span className="label-caps">Error 404</span>
      <h1 className="editorial-heading text-5xl md:text-7xl mt-2">Page Not Found</h1>
      <p className="text-sm text-ash mt-4 max-w-md mx-auto leading-relaxed">
        The page you're looking for doesn't exist or may have moved. Let's get you back on track.
      </p>
      <div className="flex items-center justify-center gap-4 mt-8">
        <Link to="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
        <Link to="/catalog">
          <Button variant="secondary">Shop Collection</Button>
        </Link>
      </div>
    </div>
  )
}
