import type { UserInfoResponse } from '@/lib/api'

// Mock user data for tests
export const mockAuthenticatedUser: UserInfoResponse = {
  id: 'test-user-id-123',
  email: 'test@example.com',
  userName: 'testuser',
  emailConfirmed: true,
}

export const mockUnauthenticatedUser = null

// Mock token data
export const mockTokens = {
  accessToken: 'mock-access-token-12345',
  refreshToken: 'mock-refresh-token-67890',
  expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
}

export const mockExpiredTokens = {
  accessToken: 'expired-access-token',
  refreshToken: 'expired-refresh-token',
  expiresAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
}

// Mock localStorage token data
export const mockStoredTokenData = {
  refreshToken: 'stored-refresh-token',
  expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
  lastRefresh: Date.now() - 60000, // 1 minute ago
}

// Mock form data
export const mockLoginData = {
  email: 'test@example.com',
  password: 'password123',
}

export const mockRegisterData = {
  email: 'newuser@example.com',
  password: 'newpassword123',
  userName: 'newuser',
}

export const mockForgotPasswordData = {
  email: 'test@example.com',
}

export const mockResetPasswordData = {
  email: 'test@example.com',
  token: 'reset-token-12345',
  newPassword: 'newpassword456',
}

export const mockConfirmEmailData = {
  userId: 'test-user-id',
  token: 'confirm-token-12345',
}
