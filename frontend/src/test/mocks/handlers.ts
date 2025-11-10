import { http, HttpResponse, delay } from 'msw'

const API_BASE_URL = 'https://localhost:3001'

// Mock user data
export const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  userName: 'testuser',
  emailConfirmed: true,
}

export const mockLoginResponse = {
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
}

export const mockRegisterResponse = {
  userId: 'new-user-id',
  email: 'newuser@example.com',
}

// Auth API handlers
export const handlers = [
  // User info endpoint
  http.get(`${API_BASE_URL}/api/Authentication/user-info`, async () => {
    await delay(50) // Simulate network delay
    return HttpResponse.json(mockUser)
  }),

  // Login endpoint
  http.post(`${API_BASE_URL}/api/Authentication/login`, async ({ request }) => {
    await delay(50)
    const body = await request.json() as { email: string; password: string }

    if (body.email === 'test@example.com' && body.password === 'password123') {
      return HttpResponse.json(mockLoginResponse, {
        headers: {
          'Set-Cookie': 'LearnTree.Auth=mock-cookie; Path=/; HttpOnly',
        },
      })
    }

    return HttpResponse.json(
      { title: 'Invalid credentials', errors: {} },
      { status: 401 }
    )
  }),

  // Register endpoint
  http.post(`${API_BASE_URL}/api/Authentication/register`, async ({ request }) => {
    await delay(50)
    const body = await request.json() as { email: string; password: string; userName: string }

    if (body.email === 'existing@example.com') {
      return HttpResponse.json(
        { title: 'User already exists', errors: { email: ['Email is already taken'] } },
        { status: 400 }
      )
    }

    return HttpResponse.json(mockRegisterResponse, { status: 201 })
  }),

  // Logout endpoint
  http.post(`${API_BASE_URL}/api/Authentication/logout`, async () => {
    await delay(50)
    return new HttpResponse(null, {
      status: 204,
      headers: {
        'Set-Cookie': 'LearnTree.Auth=; Path=/; Max-Age=0',
      },
    })
  }),

  // Refresh token endpoint
  http.post(`${API_BASE_URL}/api/Authentication/refresh`, async () => {
    await delay(50)
    return HttpResponse.json({
      accessToken: 'new-mock-access-token',
      refreshToken: 'new-mock-refresh-token',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    })
  }),

  // Confirm email endpoint
  http.post(`${API_BASE_URL}/api/Authentication/confirm-email`, async ({ request }) => {
    await delay(50)
    const body = await request.json() as { userId: string; token: string }

    if (body.userId && body.token) {
      return new HttpResponse(null, { status: 204 })
    }

    return HttpResponse.json(
      { title: 'Invalid confirmation token', errors: {} },
      { status: 400 }
    )
  }),

  // Forgot password endpoint
  http.post(`${API_BASE_URL}/api/Authentication/forgot-password`, async () => {
    await delay(50)
    return new HttpResponse(null, { status: 204 })
  }),

  // Reset password endpoint
  http.post(`${API_BASE_URL}/api/Authentication/reset-password`, async ({ request }) => {
    await delay(50)
    const body = await request.json() as { email: string; token: string; newPassword: string }

    if (body.email && body.token && body.newPassword) {
      return new HttpResponse(null, { status: 204 })
    }

    return HttpResponse.json(
      { title: 'Invalid reset token', errors: {} },
      { status: 400 }
    )
  }),

  // Resend confirmation email endpoint
  http.post(`${API_BASE_URL}/api/Authentication/resend-confirmation-email`, async () => {
    await delay(50)
    return new HttpResponse(null, { status: 204 })
  }),
]

// Error handlers for testing error scenarios
export const unauthorizedHandler = http.get(
  `${API_BASE_URL}/api/Authentication/user-info`,
  () => {
    return HttpResponse.json(
      { title: 'Unauthorized', errors: {} },
      { status: 401 }
    )
  }
)

export const serverErrorHandler = http.get(
  `${API_BASE_URL}/api/Authentication/user-info`,
  () => {
    return HttpResponse.json(
      { title: 'Internal Server Error', errors: {} },
      { status: 500 }
    )
  }
)

export const networkErrorHandler = http.get(
  `${API_BASE_URL}/api/Authentication/user-info`,
  () => {
    return HttpResponse.error()
  }
)
