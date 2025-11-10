# Refresh Token Implementation Guide

This document describes the refresh token implementation for the LearnTree authentication system.

## Overview

A refresh token system has been implemented to keep users logged in beyond the 1-hour authentication cookie expiration. The system uses:

- **Access Token (Cookie)**: 1-hour lifetime, automatically renewed
- **Refresh Token**: 7-day lifetime, stored securely
- **Token Rotation**: Old refresh tokens are revoked when used, preventing replay attacks

## Backend Implementation

### 1. Database Schema

**RefreshToken Entity** (`learntree.infrastructure/RefreshToken.cs`):
- `Id` - Unique identifier
- `UserId` - Link to ApplicationUser
- `TokenHash` - SHA256 hash of the token
- `CreatedAt` - Creation timestamp
- `ExpiresAt` - Expiration date (7 days from creation)
- `RevokedAt` - Revocation timestamp (nullable)
- `RevokedReason` - Reason for revocation
- `ReplacedByTokenId` - Link to replacement token (for rotation)

### 2. API Endpoints

#### Login/Register
- Returns `refreshToken` and `expiresAt` in response
- Cookie-based authentication for access token

#### POST `/api/Authentication/refresh`
Request:
```json
{
  "refreshToken": "base64-encoded-token"
}
```

Response:
```json
{
  "message": "Token refreshed successfully",
  "refreshToken": "new-base64-encoded-token",
  "expiresAt": "2025-10-22T12:00:00Z"
}
```

#### Logout
- Revokes all active refresh tokens for the user
- Clears authentication cookie

### 3. Security Features

- **Token Hashing**: Tokens are hashed with SHA256 before storage
- **Token Rotation**: Each refresh invalidates the old token and issues a new one
- **Automatic Cleanup**: Expired/revoked tokens remain in DB for audit
- **Cascade Delete**: Tokens are deleted when user is deleted

## Frontend Implementation

### 1. Token Storage (`frontend/src/lib/token-storage.ts`)

Utility for managing refresh tokens in localStorage:
- `setRefreshToken(token, expiresAt)` - Store token
- `getRefreshToken()` - Retrieve token
- `isTokenExpired()` - Check if expired
- `shouldRefreshToken()` - Check if refresh needed (within 5 minutes)
- `clearTokens()` - Remove tokens

### 2. API Integration

#### Automatic Refresh on 401 (`frontend/src/lib/api/client.ts`)
The API client automatically:
1. Intercepts 401 Unauthorized responses
2. Attempts to refresh the token
3. Retries the original request with new cookie
4. Handles concurrent requests during refresh

#### Manual Refresh Hook (`frontend/src/lib/api/auth.ts`)
```typescript
const { mutate: refresh } = useRefreshToken()

// Manually trigger refresh
refresh()
```

### 3. Scheduled Refresh (`frontend/src/lib/auth-context.tsx`)

The AuthProvider automatically:
- Checks every minute if token needs refresh
- Refreshes when token expires within 5 minutes
- Runs silently in the background

### 4. Login Flow Updates

The login flow now:
1. Receives refresh token from backend
2. Stores token and expiry in localStorage
3. Sets up automatic refresh mechanism

## Usage

### Backend

No changes needed - the system works automatically when:
1. User logs in (refresh token issued)
2. User makes API calls (automatic refresh on 401)
3. User logs out (tokens revoked)

### Frontend

The system works automatically, but you can also:

```typescript
import { useRefreshToken, refreshAuthToken } from '@/lib/api'

// Using the hook (for React components)
const { mutate: refresh, isLoading } = useRefreshToken()
refresh()

// Using the function directly
const success = await refreshAuthToken()
```

## Configuration

### Backend Configuration (`Program.cs`)

Current settings:
- Cookie expiration: 1 hour (with sliding expiration)
- Refresh token expiration: 7 days

To change:
```csharp
options.ExpireTimeSpan = TimeSpan.FromHours(2); // Change cookie lifetime
```

### Frontend Configuration (`token-storage.ts`)

To change when automatic refresh triggers:
```typescript
// Current: 5 minutes before expiry
const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000)

// Change to 10 minutes:
const tenMinutesFromNow = new Date(Date.now() + 10 * 60 * 1000)
```

## Testing

### Test Refresh Token Flow

1. Login to get refresh token
2. Wait 50 minutes (or manually expire cookie)
3. Make an API request
4. Verify automatic refresh occurs
5. Verify new refresh token is stored

### Test Token Rotation

1. Login
2. Call refresh endpoint
3. Try to use old refresh token
4. Verify 401 error (token revoked)

### Test Logout

1. Login
2. Logout
3. Verify refresh token is cleared from storage
4. Verify refresh token is revoked in database

## Security Considerations

1. **Token Storage**: Tokens are stored in localStorage. Consider using HttpOnly cookies for enhanced security (requires backend changes)
2. **Token Lifetime**: 7 days is a balance between convenience and security
3. **HTTPS Required**: Always use HTTPS in production
4. **XSS Protection**: Ensure proper Content Security Policy headers
5. **Token Rotation**: Prevents stolen token reuse

## Troubleshooting

### Token not refreshing automatically
- Check browser console for errors
- Verify token is stored in localStorage
- Check if `shouldRefreshToken()` returns true

### 401 errors after refresh
- Check if refresh token is expired
- Verify backend refresh endpoint is accessible
- Check CORS settings for credentials

### Refresh token not stored after login
- Check login response includes `refreshToken` and `expiresAt`
- Verify no localStorage errors in console
- Check if login success handler is called

## Migration Notes

The database migration was automatically applied during build:
- Migration name: `20251015173932_AddRefreshTokens`
- Table created: `RefreshTokens`
- Indexes created on: `TokenHash` (unique), `UserId`, `ExpiresAt`

No manual migration steps required.
