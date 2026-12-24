import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Heart, LogOut, Package, Save, ShieldCheck, ShoppingBag, UserRound } from 'lucide-react'
import { useAuthStore } from '@/context/authStore'
import { useOrderStore } from '@/context/orderStore'
import { useWishlistStore } from '@/context/wishlistStore'
import { useCartStore } from '@/context/cartStore'
import { toast } from '@/context/toastStore'
import { profileSchema } from '@/utils/validation'
import { updateAccount } from '@/services/authService'
import { DEMO_MODE } from '@/services/runtime'
import { formatDate, formatPrice, initials } from '@/utils/format'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { buttonStyles } from '@/utils/buttonStyles'
import ConfirmDialog from '@/components/common/ConfirmDialog'

export default function ProfilePage() {
  useDocumentMeta({
    title: 'Your profile',
    description:
      'Manage your demo UrbanCart account, review demo orders and update your saved details.',
  })

  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const applyServerUser = useAuthStore((state) => state.applyServerUser)
  const signOut = useAuthStore((state) => state.signOut)
  const orders = useOrderStore((state) => state.orders)
  const wishlistCount = useWishlistStore((state) => state.ids.length)
  const bagCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '', email: user?.email || '' },
    mode: 'onTouched',
  })

  useEffect(() => {
    if (user) reset({ name: user.name, email: user.email })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.name, user?.email])

  if (!user) return null

  const onSubmit = async (values) => {
    setSaved(false)
    if (DEMO_MODE) {
      updateProfile({ name: values.name.trim(), email: values.email.trim() })
      setSaved(true)
      toast.success('Profile updated', 'Your demo profile details were saved in this browser.')
      return
    }
    try {
      const updated = await updateAccount({ name: values.name.trim(), email: values.email.trim() })
      applyServerUser(updated)
      setSaved(true)
      toast.success('Profile updated', 'Your account details have been saved.')
    } catch (error) {
      toast.error('Profile not updated', error.message || 'Please try again.')
    }
  }

  const handleSignOut = () => {
    signOut()
    setConfirmSignOut(false)
    toast.info('Signed out', 'You have been signed out of the demo account.')
    navigate('/')
  }

  const stats = [
    { label: 'Demo orders', value: orders.length, icon: Package },
    { label: 'Wishlist', value: wishlistCount, icon: Heart },
    { label: 'Items in bag', value: bagCount, icon: ShoppingBag },
  ]

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-accent font-display text-xl font-semibold text-accent-ink shadow-[0_16px_40px_-18px_rgb(var(--accent)/0.9)] sm:h-20 sm:w-20 sm:text-2xl">
            {initials(user.name) || <UserRound size={24} aria-hidden="true" />}
          </span>
          <div>
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Your account
            </p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
              Hello, {user.name.split(' ')[0]}.
            </h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted">
              {user.email}
              <Badge variant="sale">Demo account</Badge>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role === 'ADMIN' && (
            <Link to="/admin" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
              <ShieldCheck size={15} aria-hidden="true" />
              Admin panel
            </Link>
          )}
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line/[0.12] px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-red-400/40 hover:text-red-400"
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-9 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass flex items-center gap-4 rounded-3xl p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
              <Icon size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-2xl font-semibold leading-none tracking-tight text-ink">
                {value}
              </p>
              <p className="mt-1.5 text-xs font-medium normal-case tracking-normal text-muted">
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="glass rounded-4xl p-6 sm:p-8" aria-labelledby="profile-details-heading">
          <h2 id="profile-details-heading" className="text-xl font-semibold">
            Profile details
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Update the name and email shown on this device. Changes are stored only in this browser.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="profile-name" className="field-label">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                {...register('name')}
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
                className={cn(
                  'field',
                  errors.name && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
                )}
              />
              {errors.name && (
                <p id="profile-name-error" className="field-error" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="profile-email" className="field-label">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'profile-email-error' : undefined}
                className={cn(
                  'field',
                  errors.email && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
                )}
              />
              {errors.email && (
                <p id="profile-email-error" className="field-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                loading={isSubmitting}
                leftIcon={<Save size={16} aria-hidden="true" />}
              >
                Save changes
              </Button>
              {saved && (
                <span className="text-xs font-medium text-accent-strong" role="status">
                  Saved locally.
                </span>
              )}
            </div>
          </form>
          <div className="mt-7 rounded-2xl border border-line/10 bg-white/[0.04] p-4 text-xs leading-5 text-muted">
            <span className="font-semibold text-ink">A note on privacy:</span> this demo never
            stores passwords, card numbers or CVVs. See our{' '}
            <Link
              to="/policies/privacy"
              className="font-medium text-ink underline underline-offset-4 hover:text-accent-strong"
            >
              privacy policy
            </Link>{' '}
            and{' '}
            <Link
              to="/policies/demo"
              className="font-medium text-ink underline underline-offset-4 hover:text-accent-strong"
            >
              how the demo works
            </Link>
            .
          </div>
        </section>

        <section className="glass rounded-4xl p-6 sm:p-8" aria-labelledby="profile-orders-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="profile-orders-heading" className="text-xl font-semibold">
                Order history
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Demo orders placed in this browser appear here.
              </p>
            </div>
            {orders.length > 0 && (
              <Link to="/shop" className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                Shop again
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-line/[0.15] px-5 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                <Package size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold text-ink">No demo orders yet</p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-muted">
                When you complete the demo checkout, your order reference and summary will be saved
                here.
              </p>
              <Link to="/shop" className={buttonStyles({ variant: 'primary', className: 'mt-5' })}>
                Explore the collection
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {orders.map((order) => {
                const count = (order.items || []).reduce((sum, item) => sum + item.quantity, 0)
                return (
                  <li key={order.id}>
                    <Link
                      to={`/order/${order.id}`}
                      className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line/10 bg-white/[0.04] p-4 transition hover:border-accent/[0.35] hover:bg-accent/[0.05] sm:p-5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <p className="font-mono text-sm font-semibold tracking-wide text-ink">
                            {order.orderNumber || order.id}
                          </p>
                          <Badge variant="sale">{order.status || 'Order'}</Badge>
                        </div>
                        <p className="mt-1.5 text-xs text-muted">
                          {formatDate(order.createdAt)}
                          {count > 0 && ` · ${count} ${count === 1 ? 'item' : 'items'}`}
                          {order.shippingMethod?.name ? ` · ${order.shippingMethod.name}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-semibold tabular-nums text-ink">
                          {formatPrice(order.totals?.total || 0)}
                        </span>
                        <ArrowRight
                          size={16}
                          className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent-strong"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        onConfirm={handleSignOut}
        title="Sign out of your demo account?"
        description="Your bag, wishlist and demo order history stay saved in this browser. You can sign back in with any valid email and password."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
      />
    </div>
  )
}
