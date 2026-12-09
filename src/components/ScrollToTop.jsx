import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Reset the window on navigation; React Router keeps the old scroll by default. */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
