import { useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Landmark,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  UserRound,
} from 'lucide-react'
import { useCartStore } from '@/context/cartStore'
import { useAuthStore } from '@/context/authStore'
import { useOrderStore } from '@/context/orderStore'
import { toast } from '@/context/toastStore'
import { buildCartLines } from '@/utils/cart'
import { calculateCartTotals } from '@/utils/pricing'
import { formatPrice } from '@/utils/format'
import {
  DEMO_NOTICE,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  STANDARD_SHIPPING,
  EXPRESS_SHIPPING,
} from '@/utils/constants'
import { CHECKOUT_STEP_FIELDS, checkoutSchema } from '@/utils/validation'
import { placeOrder as submitOrder } from '@/services/orderService'
import { DEMO_MODE } from '@/services/runtime'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import { buttonStyles } from '@/utils/buttonStyles'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import SmartImage from '@/components/common/SmartImage'
import OrderSummary from '@/components/cart/OrderSummary'
import CouponForm from '@/components/cart/CouponForm'

const STEPS = [
  { id: 1, title: 'Information', icon: UserRound },
  { id: 2, title: 'Delivery', icon: MapPin },
  { id: 3, title: 'Payment', icon: CreditCard },
]

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

const PAYMENT_ICONS = {
  upi: Smartphone,
  card: CreditCard,
  netbanking: Landmark,
  'cash-on-delivery': Banknote,
}

function FormField({ id, label, error, registration, className, ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        {...registration}
        {...props}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'field',
          error && 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
        )}
      />
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error.message}
        </p>
      )}
    </div>
  )
}

export default function CheckoutPage() {
  useDocumentMeta({
    title: 'Checkout',
    description:
      'Complete your demo UrbanCart order in three considered steps. No real payment details are collected.',
  })

  const navigate = useNavigate()
  const formTopRef = useRef(null)
  const user = useAuthStore((state) => state.user)
  const items = useCartStore((state) => state.items)
  const couponCode = useCartStore((state) => state.couponCode)
  const clearCart = useCartStore((state) => state.clearCart)
  const placeOrder = useOrderStore((state) => state.placeOrder)

  const [step, setStep] = useState(1)
  const [placed, setPlaced] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const idempotencyRef = useRef(null)

  const lines = useMemo(() => buildCartLines(items), [items])

  const {
    register,
    handleSubmit,
    trigger,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
    defaultValues: {
      email: user?.email || '',
      firstName: user?.name?.split(' ')[0] || '',
      lastName: user?.name?.split(' ').slice(1).join(' ') || '',
      phone: '',
      address1: 'Shop 12, FC Road, Shivaji Nagar',
      address2: '',
      city: 'Pune',
      region: 'Maharashtra',
      postalCode: '411005',
      country: 'India',
      shippingMethod: 'standard',
      paymentMethod: 'upi',
      terms: false,
    },
  })

  const [
    shippingMethod,
    paymentMethod,
    firstName,
    lastName,
    email,
    phone,
    address1,
    address2,
    city,
    region,
    postalCode,
    country,
  ] = useWatch({
    control,
    name: [
      'shippingMethod',
      'paymentMethod',
      'firstName',
      'lastName',
      'email',
      'phone',
      'address1',
      'address2',
      'city',
      'region',
      'postalCode',
      'country',
    ],
    defaultValue: [],
  })

  const totals = useMemo(
    () => calculateCartTotals({ items: lines, couponCode, shippingMethod }),
    [lines, couponCode, shippingMethod]
  )

  const scrollToForm = () => {
    requestAnimationFrame(() => {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const goNext = async () => {
    const valid = await trigger(CHECKOUT_STEP_FIELDS[step], { shouldFocus: true })
    if (!valid) return
    setStep((current) => Math.min(3, current + 1))
    scrollToForm()
  }

  const goBack = () => {
    setStep((current) => Math.max(1, current - 1))
    scrollToForm()
  }

  const onPlaceOrder = async (values) => {
    setSubmitError('')
    setPlaced(true)
    if (!idempotencyRef.current) {
      idempotencyRef.current =
        globalThis.crypto?.randomUUID?.() ||
        `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`
    }
    try {
      const order = await submitOrder({
        customer: values,
        values,
        lines,
        totals,
        couponCode,
        paymentMethod: values.paymentMethod,
        idempotencyKey: idempotencyRef.current,
      })
      placeOrder(order)
      toast.success('Order placed', `Reference ${order.orderNumber || order.id} - no real payment was taken.`)
      clearCart()
      navigate(`/order/${order.id}`, { replace: true })
    } catch (error) {
      setPlaced(false)
      setSubmitError(
        error.message || 'Something went wrong while placing your demo order. Please try again.'
      )
      toast.error('Order not placed', error.message || 'Please try again.')
    }
  }

  const handleFormSubmit = (event) => {
    if (step < 3) {
      event.preventDefault()
      goNext()
      return
    }
    handleSubmit(onPlaceOrder)(event)
  }

  if (!DEMO_MODE && !user) {
    return <Navigate to="/login" replace state={{ from: { pathname: '/checkout' } }} />
  }

  if (lines.length === 0 && !placed) {
    return (
      <div className="shell py-20 sm:py-28">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Checkout needs at least one item. Explore the collection and add something worth making room for."
          action={
            <>
              <Link to="/shop" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                Shop the collection
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                Back to home
              </Link>
            </>
          }
        />
      </div>
    )
  }

  const standardIsFree = totals.shipping === 0 || totals.qualifiesForFreeStandard

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to bag
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-muted">
          <Lock size={12} className="text-accent-strong" aria-hidden="true" />
          Secure checkout · Razorpay sandbox
        </span>
      </div>

      <div className="mt-7 max-w-2xl">
        <p className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Secure demo checkout
        </p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.02] sm:text-5xl">
          A few details, then it&apos;s yours.
        </h1>
      </div>

      {/* Steps */}
      <ol className="mt-9 flex items-center gap-2 sm:gap-3" aria-label="Checkout progress">
        {STEPS.map((entry, index) => {
          const Icon = entry.icon
          const complete = step > entry.id
          const current = step === entry.id
          return (
            <li
              key={entry.id}
              className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3"
              aria-current={current ? 'step' : undefined}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-full border text-xs font-semibold transition',
                    complete && 'border-accent bg-accent text-accent-ink',
                    current && 'border-accent bg-accent/10 text-accent-strong',
                    !complete && !current && 'border-line/[0.15] text-muted'
                  )}
                >
                  {complete ? (
                    <Check size={15} strokeWidth={3} aria-hidden="true" />
                  ) : (
                    <Icon size={15} aria-hidden="true" />
                  )}
                </span>
                <span
                  className={cn(
                    'min-w-0 truncate text-sm font-semibold',
                    current || complete ? 'text-ink' : 'hidden text-muted sm:inline'
                  )}
                >
                  <span className="mr-1 text-muted/70 sm:hidden">{entry.id}.</span>
                  {entry.title}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <span
                  className={cn(
                    'h-px flex-1 transition',
                    complete ? 'bg-accent/60' : 'bg-line/[0.15]'
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-9 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] xl:gap-10">
        <form
          ref={formTopRef}
          onSubmit={handleFormSubmit}
          noValidate
          className="glass scroll-mt-28 rounded-4xl p-5 sm:p-8"
          aria-label="Checkout form"
        >
          {step === 1 && (
            <fieldset>
              <legend className="font-display text-2xl font-semibold tracking-tight text-ink">
                Contact information
              </legend>
              <p className="mt-2 text-sm leading-6 text-muted">
                We&apos;ll use these details to simulate your order confirmation. Nothing is sent
                anywhere — this is a frontend demo.
              </p>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <FormField
                  id="checkout-email"
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  registration={register('email')}
                  error={errors.email}
                  className="sm:col-span-2"
                />
                <FormField
                  id="checkout-first-name"
                  label="First name"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Aarav"
                  registration={register('firstName')}
                  error={errors.firstName}
                />
                <FormField
                  id="checkout-last-name"
                  label="Last name"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Sharma"
                  registration={register('lastName')}
                  error={errors.lastName}
                />
                <FormField
                  id="checkout-phone"
                  label="Phone number"
                  type="tel"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  registration={register('phone')}
                  error={errors.phone}
                  className="sm:col-span-2"
                />
              </div>
              <p className="mt-5 text-xs leading-5 text-muted">
                By continuing you agree to our{' '}
                <Link to="/policies/terms" className="underline underline-offset-4 hover:text-ink">
                  demo terms
                </Link>{' '}
                and{' '}
                <Link
                  to="/policies/privacy"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  privacy policy
                </Link>
                .
              </p>
            </fieldset>
          )}

          {step === 2 && (
            <>
              <fieldset>
                <legend className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Shipping address
                </legend>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Where should this demo order be sent? Use any fictional or real address — nothing
                  ships.
                </p>
                <div className="mt-7 grid gap-5 sm:grid-cols-6">
                  <FormField
                    id="checkout-address1"
                    label="Street address"
                    type="text"
                    autoComplete="address-line1"
                    placeholder="Shop 12, FC Road, Shivaji Nagar"
                    registration={register('address1')}
                    error={errors.address1}
                    className="sm:col-span-6"
                  />
                  <FormField
                    id="checkout-address2"
                    label="Apartment, suite, etc. (optional)"
                    type="text"
                    autoComplete="address-line2"
                    placeholder="Apt 3B"
                    registration={register('address2')}
                    error={errors.address2}
                    className="sm:col-span-6"
                  />
                  <FormField
                    id="checkout-city"
                    label="City"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Pune"
                    registration={register('city')}
                    error={errors.city}
                    className="sm:col-span-3"
                  />
                  <div className="sm:col-span-3">
                    <label htmlFor="checkout-region" className="field-label">
                      State
                    </label>
                    <select
                      id="checkout-region"
                      autoComplete="address-level1"
                      {...register('region')}
                      aria-invalid={errors.region ? 'true' : 'false'}
                      aria-describedby={errors.region ? 'checkout-region-error' : undefined}
                      className={cn('field cursor-pointer', errors.region && 'border-red-400/60')}
                    >
                      <option value="">Select your state</option>
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state} className="bg-surface text-ink">
                          {state}
                        </option>
                      ))}
                    </select>
                    {errors.region && (
                      <p id="checkout-region-error" className="field-error" role="alert">
                        {errors.region.message}
                      </p>
                    )}
                  </div>
                  <FormField
                    id="checkout-postal"
                    label="PIN code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    placeholder="411005"
                    registration={register('postalCode')}
                    error={errors.postalCode}
                    className="sm:col-span-3"
                  />
                  <div className="sm:col-span-6">
                    <label htmlFor="checkout-country" className="field-label">
                      Country
                    </label>
                    <select
                      id="checkout-country"
                      autoComplete="country-name"
                      {...register('country')}
                      aria-invalid={errors.country ? 'true' : 'false'}
                      aria-describedby={errors.country ? 'checkout-country-error' : undefined}
                      className={cn('field cursor-pointer', errors.country && 'border-red-400/60')}
                    >
                      <option value="India" className="bg-surface text-ink">
                        India
                      </option>
                    </select>
                    {errors.country && (
                      <p id="checkout-country-error" className="field-error" role="alert">
                        {errors.country.message}
                      </p>
                    )}
                  </div>
                </div>
              </fieldset>

              <fieldset className="mt-9 border-t border-line/10 pt-7">
                <legend className="font-display text-lg font-semibold tracking-tight text-ink">
                  Delivery method
                </legend>
                <div className="mt-4 grid gap-3">
                  {SHIPPING_METHODS.map((method) => {
                    const active = shippingMethod === method.id
                    const displayPrice =
                      method.id === 'standard'
                        ? standardIsFree
                          ? 'Free'
                          : formatPrice(STANDARD_SHIPPING)
                        : totals.shipping === 0
                          ? 'Free'
                          : formatPrice(EXPRESS_SHIPPING)
                    return (
                      <label key={method.id} className="cursor-pointer">
                        <input
                          type="radio"
                          value={method.id}
                          {...register('shippingMethod')}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            'flex items-center gap-4 rounded-2xl border p-4 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                            active
                              ? 'border-accent bg-accent/[0.07]'
                              : 'border-line/[0.12] hover:border-line/25 hover:bg-line/[0.03]'
                          )}
                        >
                          <span
                            className={cn(
                              'grid h-5 w-5 shrink-0 place-items-center rounded-full border transition',
                              active ? 'border-accent bg-accent text-accent-ink' : 'border-line/25'
                            )}
                            aria-hidden="true"
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-accent-ink" />}
                          </span>
                          <Truck
                            size={18}
                            className="hidden shrink-0 text-muted sm:block"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-ink">
                              {method.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted">
                              {method.description}
                            </span>
                          </span>
                          <span
                            className={cn(
                              'shrink-0 text-sm font-semibold',
                              displayPrice === 'Free' ? 'text-accent-strong' : 'text-ink'
                            )}
                          >
                            {displayPrice}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </>
          )}

          {step === 3 && (
            <>
              <fieldset>
                <legend className="font-display text-2xl font-semibold tracking-tight text-ink">
                  Payment method
                </legend>
                <p className="mt-2 text-sm leading-6 text-muted">
                  UPI, cards, net banking or cash on delivery. Payments are handled by the
                  Razorpay sandbox — no real money moves.
                </p>
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent/[0.07] p-4">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-accent-strong"
                    aria-hidden="true"
                  />
                  <p className="text-sm leading-6 text-ink/90">
                    <span className="font-semibold">Sandbox payment.</span> Card details are entered
                    only on Razorpay&apos;s hosted page. UrbanCart never sees or stores card numbers,
                    CVVs, UPI PINs or banking credentials.
                  </p>
                </div>
                <div className="mt-5 grid gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.id
                    const Icon = PAYMENT_ICONS[method.id] || CreditCard
                    return (
                      <label key={method.id} className="cursor-pointer">
                        <input
                          type="radio"
                          value={method.id}
                          {...register('paymentMethod')}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            'flex items-start gap-4 rounded-2xl border p-4 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg',
                            active
                              ? 'border-accent bg-accent/[0.07]'
                              : 'border-line/[0.12] hover:border-line/25 hover:bg-line/[0.03]'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition',
                              active ? 'border-accent bg-accent text-accent-ink' : 'border-line/25'
                            )}
                            aria-hidden="true"
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-accent-ink" />}
                          </span>
                          <Icon
                            size={19}
                            className="mt-0.5 hidden shrink-0 text-muted sm:block"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-ink">
                              {method.label}
                            </span>
                            <span className="mt-0.5 block text-xs leading-5 text-muted">
                              {method.description}
                            </span>
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                {errors.paymentMethod && (
                  <p className="field-error" role="alert">
                    {errors.paymentMethod.message}
                  </p>
                )}
              </fieldset>

              <div className="mt-8 border-t border-line/10 pt-7">
                <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
                  Review your details
                </h3>
                <dl className="mt-4 grid gap-4 rounded-2xl border border-line/10 bg-white/[0.04] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                      Contact
                    </dt>
                    <dd className="mt-1 break-words text-ink">
                      {firstName} {lastName}
                      <br />
                      <span className="text-muted">{email}</span>
                      <br />
                      <span className="text-muted">{phone}</span>
                    </dd>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1)
                        scrollToForm()
                      }}
                      className="mt-2 text-xs font-semibold text-accent-strong underline-offset-4 hover:underline"
                    >
                      Edit information
                    </button>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold normal-case tracking-normal text-muted">
                      Ship to
                    </dt>
                    <dd className="mt-1 text-ink">
                      {address1}
                      {address2 ? `, ${address2}` : ''}
                      <br />
                      <span className="text-muted">
                        {city}, {region} {postalCode}
                        <br />
                        {country}
                      </span>
                    </dd>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(2)
                        scrollToForm()
                      }}
                      className="mt-2 text-xs font-semibold text-accent-strong underline-offset-4 hover:underline"
                    >
                      Edit delivery
                    </button>
                  </div>
                  <div className="sm:col-span-2 border-t border-line/10 pt-4 text-xs text-muted">
                    <span className="font-semibold text-ink">
                      {SHIPPING_METHODS.find((method) => method.id === shippingMethod)?.name}
                    </span>{' '}
                    · {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)} ·{' '}
                    {PAYMENT_METHODS.find((method) => method.id === paymentMethod)?.label}
                  </div>
                </dl>

                <label className="mt-6 flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    {...register('terms')}
                    aria-invalid={errors.terms ? 'true' : 'false'}
                    aria-describedby={errors.terms ? 'checkout-terms-error' : undefined}
                    className="mt-0.5 h-4 w-4 rounded border-line/25 bg-white/[0.04] accent-[rgb(var(--accent))] focus:ring-ink"
                  />
                  <span className="text-sm leading-6 text-muted">
                    I understand this is a{' '}
                    <span className="font-semibold text-ink">demo order</span> — no payment will be
                    taken and no products will be shipped.
                  </span>
                </label>
                {errors.terms && (
                  <p id="checkout-terms-error" className="field-error" role="alert">
                    {errors.terms.message}
                  </p>
                )}
              </div>
            </>
          )}

          {submitError && (
            <div
              className="mt-6 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300"
              role="alert"
            >
              {submitError}
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 1 ? (
              <Button
                variant="outline"
                onClick={goBack}
                disabled={isSubmitting}
                leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
              >
                Back
              </Button>
            ) : (
              <Link to="/cart" className={buttonStyles({ variant: 'ghost' })}>
                <ArrowLeft size={16} aria-hidden="true" />
                Return to bag
              </Link>
            )}

            {step < 3 ? (
              <Button
                variant="primary"
                size="lg"
                onClick={goNext}
                rightIcon={<ArrowRight size={17} aria-hidden="true" />}
                className="sm:min-w-[11rem]"
              >
                Continue to {step === 1 ? 'delivery' : 'payment'}
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isSubmitting}
                disabled={isSubmitting}
                className="sm:min-w-[15rem]"
              >
                {isSubmitting
                  ? 'Placing order…'
                  : `Place order · ${formatPrice(totals.total)}`}
              </Button>
            )}
          </div>
        </form>

        <aside
          className="glass rounded-4xl p-5 sm:p-6 lg:sticky lg:top-28"
          aria-labelledby="checkout-summary-heading"
        >
          <h2 id="checkout-summary-heading" className="text-xl font-semibold">
            Order summary
          </h2>

          <ul className="mt-4 max-h-64 space-y-3.5 overflow-y-auto pr-1">
            {lines.map((line) => (
              <li key={line.key} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <SmartImage
                    src={line.image}
                    alt={line.name}
                    className="h-14 w-14 rounded-xl"
                    sizes="56px"
                  />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-bg">
                    {line.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{line.name}</p>
                  <p className="truncate text-xs text-muted">
                    {[line.color, line.size ? `Size ${line.size}` : null]
                      .filter(Boolean)
                      .join(' · ') || line.brand}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                  {formatPrice(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-line/10 pt-5">
            <OrderSummary totals={totals}>
              <CouponForm subtotal={totals.subtotal} />
            </OrderSummary>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-line/10 bg-white/[0.04] p-3.5 text-xs leading-5 text-muted">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden="true" />
            <span>{DEMO_NOTICE}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
