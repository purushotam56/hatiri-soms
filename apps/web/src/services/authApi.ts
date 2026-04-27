export interface LoginSignUpApiResponse {
  user: {
    transformerData: [
      {
        id: number
        email: string
        fullName?: string | null
      },
      any[]
    ]
  }
  token: string
}

export interface LoginSignupResponse {
  user: {
        id: number
        email: string
        fullName?: string | null
  },
  token: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333/api'

async function parseError(response: Response): Promise<never> {
  let message = `Request failed with status ${response.status}`

  try {
    const body = (await response.json()) as { errors?: Array<{ message?: string }>; message?: string }
    message = body.errors?.[0]?.message ?? body.message ?? message
  } catch {
    // Ignore JSON parsing errors and use fallback message.
  }

  throw new Error(message)
}

export async function signup(payload: {
  email: string
  password: string
  passwordConfirmation: string
  fullName: string
}): Promise<LoginSignupResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      passwordConfirmation: payload.passwordConfirmation,
      fullName: payload.fullName,
    }),
  })

  if (!response.ok) {
    return parseError(response)
  }

  const body = (await response.json()) as LoginSignUpApiResponse
  const userData = body.user?.transformerData?.[0]
  return {
     user: {
      id: userData.id,
      email: userData.email,
      fullName: userData.fullName ?? null,
    },
    token: body?.token,
  }
}

export async function login(payload: {
  email: string
  password: string
}): Promise<LoginSignupResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    return parseError(response)
  }

  const body = (await response.json()) as LoginSignUpApiResponse
   const userData = body.user?.transformerData?.[0]
  return {
     user: {
      id: userData.id,
      email: userData.email,
      fullName: userData.fullName ?? null,
    },
    token: body?.token,
  }
}

export async function logout(token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    return parseError(response)
  }
}

export function saveToken(token: string): void {
  localStorage.setItem('access_token', token)
}

export function getToken(): string | null {
  return localStorage.getItem('access_token')
}

export function clearToken(): void {
  localStorage.removeItem('access_token')
}
