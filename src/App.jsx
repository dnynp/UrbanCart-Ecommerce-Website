import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import SmoothScroll from '@/components/common/SmoothScroll'
import ThemeSync from '@/components/common/ThemeSync'
import AppRoutes from '@/routes'

/**
 * Application shell: error boundary, reduced-motion-aware animation config,
 * smooth scrolling, theme synchronisation and the router. Pages live in
 * src/pages and are wired through src/routes — never directly in this file.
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
