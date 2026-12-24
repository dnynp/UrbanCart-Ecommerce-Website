import { describe, expect, it } from 'vitest'
import {
  CHECKOUT_STEP_FIELDS,
  checkoutSchema,
  contactSchema,
  forgotPasswordSchema,
  loginSchema,
  newsletterSchema,
  profileSchema,
  signupSchema,
} from './validation'

describe('form schemas', () => {
  it('validates newsletter emails', () => {
    expect(newsletterSchema.safeParse({ email: '  reader@urbancart.example ' }).success).toBe(true)
    expect(newsletterSchema.safeParse({ email: 'nope' }).success).toBe(false)
    expect(newsletterSchema.safeParse({ email: '' }).success).toBe(false)
  })

  it('validates demo login credentials', () => {
    expect(
      loginSchema.safeParse({ email: 'demo@urbancart.example', password: 'secret1' }).success
    ).toBe(true)
    expect(loginSchema.safeParse({ email: 'demo@urbancart.example', password: '123' }).success).toBe(
      false
    )
    expect(loginSchema.safeParse({ email: 'bad', password: 'secret1' }).success).toBe(false)
  })

  it('requires signup passwords to match, be strong enough and accept terms', () => {
    const base = {
      name: 'Alex Morgan',
      email: 'alex@urbancart.example',
      password: 'vellum123',
      confirmPassword: 'vellum123',
      acceptTerms: true,
    }
    expect(signupSchema.safeParse(base).success).toBe(true)

    const mismatch = signupSchema.safeParse({ ...base, confirmPassword: 'different1' })
    expect(mismatch.success).toBe(false)
    if (!mismatch.success) {
      expect(mismatch.error.issues.some((issue) => issue.path.includes('confirmPassword'))).toBe(
        true
      )
    }

    expect(
      signupSchema.safeParse({ ...base, password: 'password', confirmPassword: 'password' }).success
    ).toBe(false)
    expect(signupSchema.safeParse({ ...base, acceptTerms: false }).success).toBe(false)
    expect(signupSchema.safeParse({ ...base, name: 'A' }).success).toBe(false)
  })

  it('validates forgot-password and profile schemas', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@b.co' }).success).toBe(true)
    expect(forgotPasswordSchema.safeParse({ email: '' }).success).toBe(false)
    expect(
      profileSchema.safeParse({ name: 'Alex Morgan', email: 'alex@urbancart.example' }).success
    ).toBe(true)
    expect(profileSchema.safeParse({ name: 'A', email: 'alex@urbancart.example' }).success).toBe(false)
  })

  it('validates contact messages', () => {
    const message = {
      name: 'Alex Morgan',
      email: 'alex@urbancart.example',
      subject: 'Question about my order',
      message: 'Hello there, I have a question about delivery timing.',
    }
    expect(contactSchema.safeParse(message).success).toBe(true)
    expect(contactSchema.safeParse({ ...message, message: 'too short' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...message, subject: 'hi' }).success).toBe(false)
  })

  it('validates a complete demo checkout', () => {
    const order = {
      email: 'alex@urbancart.example',
      firstName: 'Alex',
      lastName: 'Morgan',
      phone: '9876543210',
      address1: 'Shop 12, FC Road, Shivaji Nagar',
      address2: '',
      city: 'Pune',
      region: 'Maharashtra',
      postalCode: '411005',
      country: 'India',
      shippingMethod: 'standard',
      paymentMethod: 'upi',
      terms: true,
    }
    expect(checkoutSchema.safeParse(order).success).toBe(true)
    expect(checkoutSchema.safeParse({ ...order, terms: false }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...order, paymentMethod: 'real-card' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...order, shippingMethod: 'drone' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...order, phone: 'call me' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...order, postalCode: '1' }).success).toBe(false)
    expect(CHECKOUT_STEP_FIELDS[1]).toEqual(['email', 'firstName', 'lastName', 'phone'])
    expect(CHECKOUT_STEP_FIELDS[3]).toContain('terms')
  })
})
