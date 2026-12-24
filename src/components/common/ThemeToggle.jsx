import { Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'
import { useThemeStore } from '@/context/themeStore'
import { cn } from '@/utils/cn'

export default function ThemeToggle({ className }) {
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-line/[0.12] bg-white/[0.04] text-ink transition hover:bg-line/[0.08]',
        className
      )}
    >
      <motion.span
        key={theme}
        initial={{ rotate: -70, opacity: 0, y: 8 }}
        animate={{ rotate: 0, opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="grid place-items-center"
        aria-hidden="true"
      >
        {isDark ? <Sun size={17} /> : <Moon size={17} />}
      </motion.span>
    </button>
  )
}
