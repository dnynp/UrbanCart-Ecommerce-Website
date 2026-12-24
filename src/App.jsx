import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import SmoothScroll from '@/components/common/SmoothScroll'
import ThemeSync from '@/components/common/ThemeSync'
import AppRoutes from '@/routes'

/**
 * This is the app's top-level shell. It brings together error handling,
 * motion preferences, smooth scrolling, theme syncing, and routing. Individual
 * pages live in src/pages and are connected through src/routes.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <SmoothScroll>
            <ThemeSync />
            <AppRoutes />
          </SmoothScroll>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  )
}
