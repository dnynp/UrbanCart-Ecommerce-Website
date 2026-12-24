import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email address')
  .max(120, 'Email is too long')

export const newsletterSchema = z.object({
  email,
})

export const loginSchema = z.object({
  email,
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name is too long'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    acceptTerms: z.boolean().refine((value) => value === true, {
      message: 'Please accept the demo terms to continue',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email,
})

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
  email,
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please tell us your name').max(60, 'Name is too long'),
  email,
  subject: z.string().trim().min(3, 'Add a short subject').max(100, 'Subject is too long'),
  message: z
    .string()
    .trim()
    .min(10, 'Please add a little more detail (10+ characters)')
    .max(1000, 'Message must be under 1000 characters'),
})

export const checkoutSchema = z.object({
  email,
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9](?:[\s-]?\d){9}$/, 'Enter a valid 10-digit Indian mobile number'),
  address1: z.string().trim().min(4, 'Street address is required').max(120),
  address2: z.string().trim().max(120).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required').max(60),
  region: z.string().trim().min(2, 'State is required').max(60),
  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit PIN code'),
  country: z.string().trim().min(2, 'Select a country'),
  shippingMethod: z.enum(['standard', 'express']),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cash-on-delivery']),
  terms: z.boolean().refine((value) => value === true, {
    message: 'Please confirm this is a demo order',
  }),
})

export const CHECKOUT_STEP_FIELDS = {
  1: ['email', 'firstName', 'lastName', 'phone'],
  2: ['address1', 'address2', 'city', 'region', 'postalCode', 'country', 'shippingMethod'],
  3: ['paymentMethod', 'terms'],
}
