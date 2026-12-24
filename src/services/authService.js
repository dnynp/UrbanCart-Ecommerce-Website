import { shouldSimulateFailure, wait } from './api'
import { DEMO_MODE } from './runtime'
import { mapUser } from './mappers'
import { getRefreshToken } from './session'
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_NAME } from '@/utils/admin'
import {
  forgotAccountPassword,
  loginAccount,
  logoutAccount,
  registerAccount,
  resetAccountPassword as resetAccountPasswordRequest,
  updateAccountProfile,
} from './authApi'

/**
 * Demo auth is browser-only: passwords are validated by the form schema and
 * then discarded, never persisted. API auth talks to Spring Boot and returns
 * the access/refresh token pair plus the server user.
 */
export async function demoSignIn({ email }) {
  await wait(700)
  if (shouldSimulateFailure(email)) {
    throw new Error('Demo sign-in failed. Try any other email address.')
  }
  const normalized = email.trim().toLowerCase()
  if (normalized === DEMO_ADMIN_EMAIL) {
    return { email: normalized, name: DEMO_ADMIN_NAME, role: 'ADMIN' }
  }
  return {
    email: normalized,
    name: normalized.split('@')[0].replace(/[._-]+/g, ' '),
    role: 'CUSTOMER',
  }
}

export async function demoSignUp({ name, email }) {
  await wait(850)
  if (shouldSimulateFailure(email)) {
    throw new Error('Demo sign-up failed. Try any other email address.')
  }
  const normalized = email.trim().toLowerCase()
  return {
    name: normalized === DEMO_ADMIN_EMAIL ? DEMO_ADMIN_NAME : name.trim(),
    email: normalized,
    role: normalized === DEMO_ADMIN_EMAIL ? 'ADMIN' : 'CUSTOMER',
  }
}

export async function demoForgotPassword({ email }) {
  await wait(650)
  if (shouldSimulateFailure(email)) {
    throw new Error('We could not send the demo reset link. Please try again.')
  }
  return { email: email.trim().toLowerCase() }
}

function splitFullName(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const firstName = parts[0] || ''
  return { firstName, lastName: parts.slice(1).join(' ') || firstName }
}

export async function signInAccount({ email, password }) {
  if (DEMO_MODE) {
    const demo = await demoSignIn({ email })
    return { user: { name: demo.name, email: demo.email, role: demo.role } }
  }
  const data = await loginAccount({ email, password })
  return { user: mapUser(data.user), session: data }
}

export async function signUpAccount({ name, email, password, phone }) {
  if (DEMO_MODE) {
    const demo = await demoSignUp({ name, email })
    return { user: { name: demo.name, email: demo.email, role: demo.role } }
  }
  const { firstName, lastName } = splitFullName(name)
  const data = await registerAccount({ firstName, lastName, email, password, phone })
  return { user: mapUser(data.user), session: data }
}

export async function requestPasswordReset({ email }) {
  if (DEMO_MODE) return demoForgotPassword({ email })
  const result = await forgotAccountPassword(email)
  return { email: email.trim().toLowerCase(), message: result?.message, resetToken: result?.resetToken }
}

export async function resetAccountPassword({ token, newPassword }) {
  if (DEMO_MODE) return { message: 'Password updated.' }
  return resetAccountPasswordRequest({ token, newPassword })
}

export async function updateAccount({ name, email, phone }) {
  const { firstName, lastName } = splitFullName(name)
  const dto = await updateAccountProfile({ firstName, lastName, email, phone })
  return mapUser(dto)
}

export async function signOutAccount() {
  if (DEMO_MODE) return
  const refreshToken = getRefreshToken()
  try {
    await logoutAccount(refreshToken)
  } catch {
    // Local tokens are cleared regardless; the server token is already unusable
    // once it expires or is rotated.
  }
}
