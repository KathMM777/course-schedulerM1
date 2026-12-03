const TOKEN_KEY = 'accessToken'

export function getToken() {
    return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY)
}

export function authHeaders() {
    const token = getToken()
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
}

export function getUserName() {
    const token = getToken()
    if (!token) return null
    try {
        return JSON.parse(atob(token.split('.')[1])).name
    } catch {
        return null
    }
}