import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, MessageSquare, Send } from 'lucide-react'
import { contactSchema } from '@/utils/validation'
import { submitContactMessage } from '@/services/contactService'
import { toast } from '@/context/toastStore'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { cn } from '@/utils/cn'
import Button from '@/components/common/Button'
import Reveal, { Stagger, StaggerItem } from '@/components/common/Reveal'
import { buttonStyles } from '@/utils/buttonStyles'

const contactCards = [
  {
    icon: Mail,
    label: 'Email us',
    value: 'hello@urbancart.example',
    hint: 'We reply within one business day.',
    href: 'mailto:hello@urbancart.example',
  },
  {
    icon: Clock,
    label: 'Studio hours',
    value: 'Mon–Fri · 9:00–17:00',
    hint: 'Closed on weekends and public holidays.',
  },
  {
    icon: MapPin,
    label: 'The studio',
    value: 'Shivaji Nagar, Pune, Maharashtra 411005',
    hint: 'Fictional address for this demo storefront.',
  },
]

function Field({ id, label, error, registration, className, children, ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children || (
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
      )}
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error.message}
        </p>
      )}
    </div>
  )
}

export default function ContactPage() {
  useDocumentMeta({
    title: 'Contact us',
    description:
      'Questions about a product, an order or a partnership? Send the UrbanCart team a message and we will get back to you.',
  })

  const [ticket, setTicket] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
    mode: 'onTouched',
  })

  const onSubmit = async (values) => {
    try {
      const result = await submitContactMessage(values)
      setTicket({ ...result, name: values.name.split(' ')[0], email: values.email })
      reset()
      toast.success('Message "sent"', `Your demo reference is ${result.ticketId}.`)
    } catch (error) {
      setError('root', { message: error.message || 'Something went wrong. Please try again.' })
      toast.error('Message not sent', error.message || 'Please try again.')
    }
  }

  return (
    <div className="shell pb-8 pt-8 sm:pt-12">
      <Reveal className="max-w-3xl">
        <p className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          We&apos;re here to help
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.0] sm:text-5xl lg:text-6xl">
          A real person reads every message.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">
          Questions about a product, a delivery or an existing demo order? Tell us what&apos;s on
          your mind and we will point you in the right direction — usually within one business day.
        </p>
      </Reveal>

      <div className="mt-10 grid items-start gap-6 lg:mt-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
        <Stagger className="space-y-4" delay={0.06}>
          {contactCards.map(({ icon: Icon, label, value, hint, href }) => (
            <StaggerItem key={label} className="glass flex items-start gap-4 rounded-3xl p-5 sm:p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                <Icon size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold normal-case tracking-normal text-muted">
                  {label}
                </p>
                {href ? (
                  <a
                    href={href}
                    className="mt-1 block break-all font-display text-lg font-semibold text-ink transition hover:text-accent-strong"
                  >
                    {value}
                  </a>
                ) : (
                  <p className="mt-1 font-display text-lg font-semibold text-ink">{value}</p>
                )}
                <p className="mt-1 text-sm leading-6 text-muted">{hint}</p>
              </div>
            </StaggerItem>
          ))}

          <StaggerItem className="rounded-3xl border border-line/10 bg-white/[0.04] p-5 sm:p-6">
            <p className="text-sm font-semibold text-ink">Looking for a quick answer?</p>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              Shipping, returns, coupon codes and demo account questions are covered in our FAQ.
            </p>
            <Link
              to="/faq"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong transition hover:gap-2.5"
            >
              Read the FAQ
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </StaggerItem>
        </Stagger>

        <Reveal as="section" delay={0.1} className="glass rounded-4xl p-5 sm:p-8" aria-labelledby="contact-form-heading">
          {ticket ? (
            <div className="py-4" role="status">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                <CheckCircle2 size={28} aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">
                Thanks, {ticket.name} — message received.
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-muted">
                Your demo reference is{' '}
                <span className="font-mono font-semibold text-ink">{ticket.ticketId}</span>. In a
                live store, a confirmation would arrive at{' '}
                <span className="font-semibold text-ink">{ticket.email}</span> shortly. For this
                frontend demo, your message was saved only in this browser and nothing was sent.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button variant="primary" size="lg" onClick={() => setTicket(null)}>
                  Send another message
                </Button>
                <Link to="/shop" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                  Back to shopping
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-strong">
                  <MessageSquare size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="contact-form-heading" className="text-2xl font-semibold">
                    Send us a message
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted">
                    Fill in the form and we will come back to you. Fields marked with * are
                    required.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-7 grid gap-5 sm:grid-cols-2"
              >
                <Field
                  id="contact-name"
                  label="Your name *"
                  type="text"
                  autoComplete="name"
                  placeholder="Aarav Sharma"
                  registration={register('name')}
                  error={errors.name}
                />
                <Field
                  id="contact-email"
                  label="Email address *"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  registration={register('email')}
                  error={errors.email}
                />
                <Field
                  id="contact-subject"
                  label="Subject *"
                  type="text"
                  placeholder="Question about the Halcyon Pro"
                  registration={register('subject')}
                  error={errors.subject}
                  className="sm:col-span-2"
                />
                <Field
                  id="contact-message"
                  label="Message *"
                  error={errors.message}
                  className="sm:col-span-2"
                >
                  <textarea
                    id="contact-message"
                    rows={6}
                    placeholder="Tell us a little about what you need…"
                    {...register('message')}
                    aria-invalid={errors.message ? 'true' : 'false'}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    className={cn(
                      'field resize-y leading-6',
                      errors.message &&
                        'border-red-400/60 focus:border-red-400 focus:ring-red-400/20'
                    )}
                  />
                </Field>

                {errors.root && (
                  <div
                    className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300 sm:col-span-2"
                    role="alert"
                  >
                    {errors.root.message}
                  </div>
                )}

                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-xs text-xs leading-5 text-muted">
                    Demo form — your message is stored locally in this browser and never
                    transmitted.
                  </p>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={isSubmitting}
                    rightIcon={<Send size={16} aria-hidden="true" />}
                    className="sm:min-w-[11rem]"
                  >
                    {isSubmitting ? 'Sending…' : 'Send message'}
                  </Button>
                </div>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </div>
  )
}
