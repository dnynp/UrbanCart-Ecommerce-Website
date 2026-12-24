import { Component } from 'react'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'
import { buttonStyles } from '@/utils/buttonStyles'
import Logo from './Logo'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // Keep this in the local console for debugging; nothing leaves the browser.
    console.error('UrbanCart UI error:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-5 text-center text-ink">
        <Logo />
        <div className="mt-10 grid h-16 w-16 place-items-center rounded-2xl bg-pop/10 text-pop">
          <AlertTriangle size={28} aria-hidden="true" />
        </div>
        <p className="eyebrow mt-6">Something went off-script</p>
        <h1 className="mt-3 max-w-xl text-3xl font-semibold sm:text-4xl">
          This page hit an unexpected snag.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">
          Your bag and wishlist are safe in this browser. Try again, or head back to the storefront.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={this.handleReset}
            className={buttonStyles({ variant: 'primary' })}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </button>
          <a href="/" className={buttonStyles({ variant: 'outline' })}>
            <Home size={16} aria-hidden="true" />
            Back to home
          </a>
        </div>
      </div>
    )
  }
}
