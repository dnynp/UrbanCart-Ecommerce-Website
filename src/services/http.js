import {
  clearSessionTokens,
  getAccessToken,
  getRefreshToken,
  notifySessionExpired,
  setSessionTokens,
} from './session'

/** Spring Boot API base URL, defaulting to the same-origin `/api/v1` proxy. */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_FAILED', details = [] } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

async function parseResponse(response) {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { raw: text }
  }
}

function toApiError(status, payload) {
  const error = payload?.error
  return new ApiError(error?.message || `Request failed (${status}).`, {
    status,
    code: error?.code || `HTTP_${status}`,
    details: error?.details || [],
  })
}

async function requestRaw(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
  const requestHeaders = { Accept: 'application/json', ...headers }
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json'
  const token = auth ? getAccessToken() : null
  if (token) requestHeaders.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('We could not reach the UrbanCart store. Check your connection and try again.', {
      status: 0,
      code: 'NETWORK_ERROR',
    })
  }
  const payload = await parseResponse(response)
  return { response, payload }
}

let refreshInFlight = null

async function refreshSession() {
  const token = getRefreshToken()
  if (!token) throw new ApiError('Your session has expired. Please sign in again.', { status: 401, code: 'SESSION_EXPIRED' })
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const { response, payload } = await requestRaw('/auth/refresh', {
        method: 'POST',
        body: { refreshToken: token },
        auth: false,
      })
      if (!response.ok || !payload?.data?.accessToken) {
        throw toApiError(response.status, payload)
      }
      setSessionTokens(payload.data)
      return payload.data
    })().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

/**
 * Calls the API and unwraps its standard `ApiResponse` envelope.
 *
 * Access tokens are sent only as Bearer headers. After a 401, a request with a
 * saved refresh token retries once after a shared token refresh. If that fails,
 * the session is cleared and listeners are notified.
 */
export async function apiRequest(path, { method = 'GET', body, auth = true, headers = {}, retry = true } = {}) {
  const { response, payload } = await requestRaw(path, { method, body, auth, headers })

  if (response.status === 401 && auth && retry && getRefreshToken()) {
    try {
      await refreshSession()
    } catch {
      notifySessionExpired()
      throw new ApiError('Your session has expired. Please sign in again.', {
        status: 401,
        code: 'SESSION_EXPIRED',
      })
    }
    return apiRequest(path, { method, body, auth, headers, retry: false })
  }

  if (!response.ok || payload?.success === false) {
    throw toApiError(response.status, payload)
  }
  return payload?.data
}

/** Like apiRequest, but also includes pagination metadata from the response. */
export async function apiRequestWithMeta(path, options = {}) {
  const { response, payload } = await requestRaw(path, { auth: options.auth !== false, ...options })
  if (response.status === 401 && options.auth !== false && !options.retry && getRefreshToken()) {
    try {
      await refreshSession()
      return apiRequestWithMeta(path, { ...options, retry: true })
    } catch {
      notifySessionExpired()
      throw new ApiError('Your session has expired. Please sign in again.', {
        status: 401,
        code: 'SESSION_EXPIRED',
      })
    }
  }
  if (!response.ok || payload?.success === false) throw toApiError(response.status, payload)
  return { data: payload?.data, meta: payload?.meta || null }
}

export { clearSessionTokens }
