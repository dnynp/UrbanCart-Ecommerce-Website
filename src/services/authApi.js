import { apiRequest } from './http'

export async function loginAccount({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase(), password },
  })
}

export async function registerAccount({ firstName, lastName, email, password, phone }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    auth: false,
    body: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password,
      phone: phone?.trim() || undefined,
    },
  })
}

export async function refreshAccount(refreshToken) {
  return apiRequest('/auth/refresh', {
    method: 'POST',
    auth: false,
    body: { refreshToken },
  })
}

export async function logoutAccount(refreshToken) {
  return apiRequest('/auth/logout', {
    method: 'POST',
    auth: false,
    body: refreshToken ? { refreshToken } : {},
  })
}

export async function forgotAccountPassword(email) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase() },
  })
}

export async function resetAccountPassword({ token, newPassword }) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    auth: false,
    body: { token, newPassword },
  })
}

export async function updateAccountProfile({ firstName, lastName, email, phone }) {
  return apiRequest('/users/me', {
    method: 'PUT',
    body: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || undefined,
    },
  })
}

export async function changeAccountPassword({ currentPassword, newPassword }) {
  return apiRequest('/users/me/password', {
    method: 'PUT',
    body: { currentPassword, newPassword },
  })
}
