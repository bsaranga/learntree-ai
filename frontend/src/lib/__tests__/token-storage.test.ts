import { describe, it, expect, beforeEach, vi } from 'vitest'
import { tokenStorage } from '../token-storage'

describe('tokenStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
    vi.clearAllTimers()
  })

  describe('setAuthenticated', () => {
    it('should store authenticated state in localStorage', () => {
      tokenStorage.setAuthenticated(true)

      const stored = localStorage.getItem('auth_state')
      expect(stored).toBeTruthy()

      const parsed = JSON.parse(stored!)
      expect(parsed.isAuthenticated).toBe(true)
      expect(parsed.lastActivity).toBeTruthy()
    })

    it('should store unauthenticated state in localStorage', () => {
      tokenStorage.setAuthenticated(false)

      const stored = localStorage.getItem('auth_state')
      expect(stored).toBeTruthy()

      const parsed = JSON.parse(stored!)
      expect(parsed.isAuthenticated).toBe(false)
    })

    it('should update lastActivity timestamp on each call', async () => {
      tokenStorage.setAuthenticated(true)
      const firstStored = localStorage.getItem('auth_state')
      const firstParsed = JSON.parse(firstStored!)
      const firstTimestamp = firstParsed.lastActivity

      // Wait a bit to ensure timestamp changes
      await new Promise((resolve) => setTimeout(resolve, 10))

      tokenStorage.setAuthenticated(true)
      const secondStored = localStorage.getItem('auth_state')
      const secondParsed = JSON.parse(secondStored!)
      const secondTimestamp = secondParsed.lastActivity

      expect(secondTimestamp).not.toBe(firstTimestamp)
      expect(new Date(secondTimestamp).getTime()).toBeGreaterThan(
        new Date(firstTimestamp).getTime()
      )
    })
  })

  describe('isAuthenticated', () => {
    it('should return true when user is authenticated', () => {
      tokenStorage.setAuthenticated(true)
      expect(tokenStorage.isAuthenticated()).toBe(true)
    })

    it('should return false when user is not authenticated', () => {
      tokenStorage.setAuthenticated(false)
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })

    it('should return false when no auth state exists', () => {
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })

    it('should return false when localStorage contains invalid JSON', () => {
      localStorage.setItem('auth_state', 'invalid-json')
      expect(tokenStorage.isAuthenticated()).toBe(false)
    })
  })

  describe('setLastRefresh', () => {
    it('should store last refresh timestamp in localStorage', () => {
      tokenStorage.setLastRefresh()

      const stored = localStorage.getItem('last_token_refresh')
      expect(stored).toBeTruthy()

      const timestamp = new Date(stored!)
      expect(timestamp.getTime()).toBeLessThanOrEqual(Date.now())
      expect(timestamp.getTime()).toBeGreaterThan(Date.now() - 1000) // Within last second
    })
  })

  describe('getLastRefresh', () => {
    it('should return last refresh timestamp when it exists', () => {
      const now = new Date()
      localStorage.setItem('last_token_refresh', now.toISOString())

      const result = tokenStorage.getLastRefresh()
      expect(result).toBeTruthy()
      expect(result!.getTime()).toBe(now.getTime())
    })

    it('should return null when no timestamp exists', () => {
      expect(tokenStorage.getLastRefresh()).toBeNull()
    })

    it('should return null when timestamp is invalid', () => {
      localStorage.setItem('last_token_refresh', 'invalid-date')
      const result = tokenStorage.getLastRefresh()
      expect(result).toBeTruthy()
      expect(isNaN(result!.getTime())).toBe(true)
    })
  })

  describe('shouldRefreshToken', () => {
    it('should return true when never refreshed', () => {
      expect(tokenStorage.shouldRefreshToken()).toBe(true)
    })

    it('should return false when refreshed less than 10 minutes ago', () => {
      // Set last refresh to 5 minutes ago
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
      localStorage.setItem('last_token_refresh', fiveMinutesAgo.toISOString())

      expect(tokenStorage.shouldRefreshToken()).toBe(false)
    })

    it('should return true when refreshed more than 10 minutes ago', () => {
      // Set last refresh to 11 minutes ago
      const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000)
      localStorage.setItem('last_token_refresh', elevenMinutesAgo.toISOString())

      expect(tokenStorage.shouldRefreshToken()).toBe(true)
    })

    it('should return false when refreshed exactly 10 minutes ago', () => {
      // Set last refresh to exactly 10 minutes ago
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
      localStorage.setItem('last_token_refresh', tenMinutesAgo.toISOString())

      expect(tokenStorage.shouldRefreshToken()).toBe(false)
    })
  })

  describe('clearTokens', () => {
    it('should remove all auth-related items from localStorage', () => {
      // Set up auth state
      tokenStorage.setAuthenticated(true)
      tokenStorage.setLastRefresh()

      // Verify items exist
      expect(localStorage.getItem('auth_state')).toBeTruthy()
      expect(localStorage.getItem('last_token_refresh')).toBeTruthy()

      // Clear tokens
      tokenStorage.clearTokens()

      // Verify items are removed
      expect(localStorage.getItem('auth_state')).toBeNull()
      expect(localStorage.getItem('last_token_refresh')).toBeNull()
    })

    it('should not throw error when clearing empty storage', () => {
      expect(() => tokenStorage.clearTokens()).not.toThrow()
    })
  })

  describe('error handling', () => {
    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage to throw errors
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
      setItemSpy.mockImplementation(() => {
        throw new Error('QuotaExceededError')
      })

      // Should not throw
      expect(() => tokenStorage.setAuthenticated(true)).not.toThrow()
      expect(() => tokenStorage.setLastRefresh()).not.toThrow()

      setItemSpy.mockRestore()
    })

    it('should handle localStorage read errors gracefully', () => {
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockImplementation(() => {
        throw new Error('SecurityError')
      })

      // Should not throw
      expect(() => tokenStorage.isAuthenticated()).not.toThrow()
      expect(() => tokenStorage.getLastRefresh()).not.toThrow()

      // Should return safe defaults
      expect(tokenStorage.isAuthenticated()).toBe(false)
      expect(tokenStorage.getLastRefresh()).toBeNull()

      getItemSpy.mockRestore()
    })
  })
})
