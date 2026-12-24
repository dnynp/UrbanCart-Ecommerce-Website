import { Suspense, useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import AnnouncementBar from '@/components/layout/AnnouncementBar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileNav from '@/components/layout/MobileNav'
import SearchDialog from '@/components/layout/SearchDialog'
import CartDrawer from '@/components/cart/CartDrawer'
import Toaster from '@/components/common/Toaster'
import PageTransition from '@/components/common/PageTransition'
import PageLoader from '@/components/common/PageLoader'
import ScrollToTop from '@/components/common/ScrollToTop'
import SessionSync from '@/components/system/SessionSync'
import { useCatalogLoader } from '@/hooks/useCatalogLoader'
import { useUiStore } from '@/context/uiStore'

export default function RootLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const closeAll = useUiStore((state) => state.closeAll)
  useCatalogLoader()

  useEffect(() => {
    closeAll()
  }, [location.pathname, closeAll])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[200] rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <ScrollToTop />
      <SessionSync />
      <AnnouncementBar />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <Suspense fallback={<PageLoader />}>{outlet}</Suspense>
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <MobileNav />
      <SearchDialog />
      <CartDrawer />
      <Toaster />
    </div>
  )
}
