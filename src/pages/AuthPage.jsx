import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useAuthStore } from '@/context/authStore'
import { toast } from '@/context/toastStore'
import { requestPasswordReset, signInAccount, signUpAccount } from '@/services/authService'
import { forgotPasswordSchema, loginSchema, signupSchema } from '@/utils/validation'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import { buttonStyles } from '@/utils/buttonStyles'
import Button from '@/components/common/Button'
import SmartImage from '@/components/common/SmartImage'
import EmptyState from '@/components/common/EmptyState'

const MODE_META = {
  login: {
    eyebrow: 'Welcome back',
    title: 'Sign in to your account',
    description: 'Pick up where you left off — your bag, wishlist and demo orders are waiting.',
    submit: 'Sign in',
    loading: 'Signing in…',
    docTitle: 'Sign in',
  },
  signup: {
    eyebrow: 'Join UrbanCart',
    title: 'Create your account',
    description:
      'Save favourites, check out faster and keep track of your demo orders in this browser.',
    submit: 'Create account',
    loading: 'Creating account…',
    docTitle: 'Create account',
  },
  forgot: {
    eyebrow: 'Account help',
    title: 'Reset your password',
    description:
      'Enter your email and we will simulate sending a reset link. No email is actually sent.',
    submit: 'Send demo reset link',
    loading: 'Preparing link…',
    docTitle: 'Forgot password',
  },
}

const FORM_CONFIG = {
  login: {
    schema: loginSchema,
    defaults: { email: '', password: '' },
  },
  signup: {
    schema: signupSchema,
    defaults: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  },
  forgot: {
    schema: forgotPasswordSchema,
    defaults: { email: '' },
  },
}

function PasswordField({
  id,
  label,
  error,
  registration,
  autoComplete,
  show,
  onToggle,
  placeholder,
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          {...registration}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'field pr-12',
            error && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
          )}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-line/[0.08] hover:text-ink"
        >
          {show ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error.message}
        </p>
      )}
    </div>
  )
}

function AuthForm({ mode, redirectTo }) {
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const authenticate = useAuthStore((state) => state.authenticate)
  const [showPassword, setShowPassword] = useState(false)
  const [sentEmail, setSentEmail] = useState('')

  const config = FORM_CONFIG[mode]
  const meta = MODE_META[mode]

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(config.schema),
    defaultValues: config.defaults,
    mode: 'onTouched',
  })

  const onSubmit = async (values) => {
    try {
      if (mode === 'forgot') {
        const result = await requestPasswordReset(values)
        setSentEmail(result.email)
        toast.success(
          'Reset link requested',
          'If an account exists for that email, a reset link has been prepared.'
        )
        return
      }
      if (mode === 'login') {
        const result = await signInAccount(values)
        if (result.session) {
          await authenticate(result)
        } else {
          signIn({
            name: result.user?.name,
            email: result.user?.email || values.email,
            role: result.user?.role,
          })
        }
        toast.success('Welcome back', 'You are signed in.')
      } else {
        const result = await signUpAccount(values)
        if (result.session) {
          await authenticate(result)
        } else {
          signIn({
            name: result.user?.name,
            email: result.user?.email || values.email,
            role: result.user?.role,
          })
        }
        toast.success('Account created', 'Welcome to UrbanCart - your account is ready.')
      }
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setError('root', { message: error.message || 'Something went wrong. Please try again.' })
      toast.error('Authentication failed', error.message || 'Please try again.')
    }
  }

  if (mode === 'forgot' && sentEmail) {
    return (
      <div>
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
          <MailCheck size={28} aria-hidden="true" />
        </div>
        <h1 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl">
          Check your inbox.
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-muted">
          If this were a live store, a password reset link would be on its way to{' '}
          <span className="font-semibold text-ink">{sentEmail}</span>. Because this is a frontend
          demo, no email was sent.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/login" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
            Back to sign in
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setSentEmail('')}
            className={buttonStyles({ variant: 'outline', size: 'lg' })}
          >
            Use a different email
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        {meta.eyebrow}
      </p>
      <h1 className="mt-3 text-3xl font-semibold leading-[1.05] sm:text-4xl">{meta.title}</h1>
      <p className="mt-3 text-[15px] leading-7 text-muted">{meta.description}</p>

      {mode !== 'forgot' && (
        <div
          className="mt-7 grid grid-cols-2 gap-1 rounded-full border border-line/10 bg-white/[0.04] p-1"
          role="tablist"
          aria-label="Account options"
        >
          <Link
            to="/login"
            role="tab"
            aria-selected={mode === 'login'}
            className={cn(
              'rounded-full px-4 py-2.5 text-center text-sm font-semibold transition',
              mode === 'login' ? 'bg-ink text-bg shadow-soft' : 'text-muted hover:text-ink'
            )}
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            role="tab"
            aria-selected={mode === 'signup'}
            className={cn(
              'rounded-full px-4 py-2.5 text-center text-sm font-semibold transition',
              mode === 'signup' ? 'bg-ink text-bg shadow-soft' : 'text-muted hover:text-ink'
            )}
          >
            Create account
          </Link>
        </div>
      )}

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line/10 bg-white/[0.04] p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
        <p className="text-xs leading-5 text-muted">
          <span className="font-semibold text-ink">Demo authentication.</span> Accounts exist only
          in this browser. Any valid email and password work, and your password is never stored or
          sent. Please don&apos;t use a real one.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-name" className="field-label">
              Full name
            </label>
            <div className="relative">
              <UserRound
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                {...register('name')}
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'auth-name-error' : undefined}
                className={cn(
                  'field pl-11',
                  errors.name && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
                )}
              />
            </div>
            {errors.name && (
              <p id="auth-name-error" className="field-error" role="alert">
                {errors.name.message}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <MailCheck
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'auth-email-error' : undefined}
              className={cn(
                'field pl-11',
                errors.email && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
              )}
            />
          </div>
          {errors.email && (
            <p id="auth-email-error" className="field-error" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {mode !== 'forgot' && (
          <PasswordField
            id="auth-password"
            label="Password"
            placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            registration={register('password')}
            error={errors.password}
            show={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
          />
        )}

        {mode === 'signup' && (
          <PasswordField
            id="auth-confirm-password"
            label="Confirm password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            registration={register('confirmPassword')}
            error={errors.confirmPassword}
            show={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
          />
        )}

        {mode === 'signup' && (
          <div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                {...register('acceptTerms')}
                aria-invalid={errors.acceptTerms ? 'true' : 'false'}
                aria-describedby={errors.acceptTerms ? 'auth-terms-error' : undefined}
                className="mt-0.5 h-4 w-4 rounded border-line/25 bg-white/[0.04] accent-[rgb(var(--accent))] focus:ring-ink"
              />
              <span className="text-sm leading-6 text-muted">
                I agree to the{' '}
                <Link
                  to="/policies/terms"
                  className="font-medium text-ink underline underline-offset-4 hover:text-accent-strong"
                >
                  demo terms
                </Link>{' '}
                and{' '}
                <Link
                  to="/policies/privacy"
                  className="font-medium text-ink underline underline-offset-4 hover:text-accent-strong"
                >
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p id="auth-terms-error" className="field-error" role="alert">
                {errors.acceptTerms.message}
              </p>
            )}
          </div>
        )}

        {errors.root && (
          <div
            className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300"
            role="alert"
          >
            {errors.root.message}
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full">
          {isSubmitting ? meta.loading : meta.submit}
          {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
        </Button>
      </form>

      <div className="mt-6 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        {mode === 'login' && (
          <>
            <Link
              to="/forgot-password"
              className="font-medium text-ink underline-offset-4 transition hover:text-accent-strong hover:underline"
            >
              Forgot your password?
            </Link>
            <span>
              New here?{' '}
              <Link to="/signup" className="font-semibold text-accent-strong hover:underline">
                Create an account
              </Link>
            </span>
          </>
        )}
        {mode === 'signup' && (
          <span>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent-strong hover:underline">
              Sign in
            </Link>
          </span>
        )}
        {mode === 'forgot' && (
          <Link to="/login" className="font-semibold text-accent-strong hover:underline">
            Back to sign in
          </Link>
        )}
      </div>
    </div>
  )
}

export default function AuthPage({ mode = 'login' }) {
  const user = useAuthStore((state) => state.user)
  const signOut = useAuthStore((state) => state.signOut)
  const location = useLocation()
  const meta = MODE_META[mode] || MODE_META.login

  useDocumentMeta({
    title: meta.docTitle,
    description:
      'Demo authentication for the UrbanCart storefront. Accounts are stored only in this browser and no real credentials are collected.',
  })

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname || '/profile'}${from.search || ''}` : '/profile'

  return (
    <div className="shell py-8 sm:py-12 lg:py-16">
      <div className="mx-auto grid max-w-6xl items-stretch gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
        <aside className="relative hidden min-h-[640px] overflow-hidden rounded-5xl border border-line/10 lg:block">
          <SmartImage
            src="/products/1511081692775-05d0f180a065.jpg"
            alt="A warm, minimalist café interior with sculptural pendant lights"
            className="absolute inset-0 h-full w-full"
            sizes="45vw"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/[0.35] to-black/20"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-9 text-white xl:p-11">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold normal-case tracking-normal backdrop-blur-md">
              <Sparkles size={13} className="text-accent-strong" aria-hidden="true" />
              The UrbanCart circle
            </span>
            <h2 className="mt-5 max-w-md font-display text-3xl font-semibold leading-[1.08] xl:text-4xl">
              A calmer way to shop for the things you use every day.
            </h2>
            <ul className="mt-7 space-y-3 text-sm text-white/80">
              <li className="flex items-center gap-3">
                <ShieldCheck size={17} className="shrink-0 text-accent-strong" aria-hidden="true" />
                One account for wishlist, bag and demo orders
              </li>
              <li className="flex items-center gap-3">
                <LockKeyhole size={17} className="shrink-0 text-accent-strong" aria-hidden="true" />
                No passwords stored — this is a demo-only experience
              </li>
              <li className="flex items-center gap-3">
                <Sparkles size={17} className="shrink-0 text-accent-strong" aria-hidden="true" />
                Early access to new arrivals and member offers
              </li>
            </ul>
          </div>
        </aside>

        <section className="glass flex flex-col justify-center rounded-5xl p-6 sm:p-10 xl:p-14">
          {user ? (
            <EmptyState
              icon={UserRound}
              title={`You're signed in, ${user.name.split(' ')[0]}`}
              description={`You are browsing as ${user.email}. Head to your profile to manage your details and demo orders, or sign out to use a different account.`}
              className="border-0 bg-transparent px-0 py-6 shadow-none backdrop-blur-none sm:px-0 sm:py-6"
              action={
                <>
                  <Link to="/profile" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                    Go to profile
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      signOut()
                      toast.info('Signed out', 'You have been signed out of the demo account.')
                    }}
                  >
                    Sign out
                  </Button>
                </>
              }
            />
          ) : (
            <AuthForm key={mode} mode={mode} redirectTo={redirectTo} />
          )}
        </section>
      </div>
    </div>
  )
}
