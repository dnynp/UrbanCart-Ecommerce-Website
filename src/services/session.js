/**
 * Token session storage for API mode.
 *
 * The short-lived access token stays in memory only. The rotating refresh
 * token is persisted so a page reload can restore the session; both are
 * cleared on logout, refresh-token reuse or any unrecoverable 401.
 */
const REFRESH_KEY = 'urbancart-refresh-token'

let accessToken = null
let refreshToken = null
let sessionExpiredHandler = null

function readStoredRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_KEY)
  } catch {
    return null
  }
}

function storeRefreshToken(token) {
  try {
    if (token) localStorage.setItem(REFRESH_KEY, token)
    else localStorage.removeItem(REFRESH_KEY)
  } catch {
    // Storage can be unavailable in private browsing; the in-memory session still works.
  }
}

export function getAccessToken() {
  return accessToken
}

export function getRefreshToken() {
  if (!refreshToken) refreshToken = readStoredRefreshToken()
  return refreshToken
}

export function setSessionTokens({ accessToken: access, refreshToken: refresh } = {}) {
  accessToken = access || null
  refreshToken = refresh || null
  storeRefreshToken(refreshToken)
}

export function clearSessionTokens() {
  accessToken = null
  refreshToken = null
  storeRefreshToken(null)
}

export function onSessionExpired(handler) {
  sessionExpiredHandler = handler
  return () => {
    if (sessionExpiredHandler === handler) sessionExpiredHandler = null
  }
}

export function notifySessionExpired() {
  clearSessionTokens()
  if (typeof sessionExpiredHandler === 'function') sessionExpiredHandler()
}
