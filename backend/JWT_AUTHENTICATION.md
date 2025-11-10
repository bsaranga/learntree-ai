# JWT Authentication Implementation

This document describes the JWT-based authentication system implemented in LearnTree.

## Overview

The authentication system uses:
- **Access Token (JWT)**: Short-lived (15 minutes), sent as HTTP-only cookie
- **Refresh Token**: Long-lived (7 days), sent as HTTP-only cookie, stored hashed in database
- **Token Rotation**: Refresh tokens are rotated on use to prevent replay attacks

## Architecture

### Token Flow

1. **Login**: User provides email/password → Server validates → Issues JWT access token + refresh token as HTTP-only cookies
2. **Authentication**: Client makes request → Server reads JWT from cookie → Validates JWT → Grants access
3. **Token Refresh**: Access token expires → Client calls `/api/Authentication/refresh` → Server reads refresh token from cookie → Validates and rotates → Issues new tokens
4. **Logout**: Client calls `/api/Authentication/logout` → Server revokes all refresh tokens → Clears cookies

### Security Features

- **HTTP-only Cookies**: Tokens are never accessible to JavaScript (XSS protection)
- **Secure Flag**: Cookies only sent over HTTPS
- **SameSite=Strict**: CSRF protection for auth cookies
- **Token Hashing**: Refresh tokens hashed (SHA256) before database storage
- **Token Rotation**: Each refresh invalidates old token and issues new one
- **No ClockSkew**: JWT validation has zero tolerance for expiration

## Backend Configuration

### Required Configuration (appsettings.json)

```json
{
  "Jwt": {
    "Secret": "<min-32-character-secret-key>",
    "Issuer": "LearnTreeAPI",
    "Audience": "LearnTreeClient",
    "AccessTokenExpirationMinutes": "15"
  },
  "ConnectionStrings": {
    "LearnTreeDb": "Host=localhost;Database=learntree;Username=<user>;Password=<password>"
  },
  "Authentication": {
    "Google": {
      "ClientId": "<google-client-id>",
      "ClientSecret": "<google-client-secret>"
    }
  }
}
```

**Important**: The `Jwt:Secret` must be at least 32 characters for HS256 algorithm.

### Service Registration

Services registered in `Program.cs`:
- `IJwtTokenService` (Singleton) - Generates and validates JWT tokens
- `IAuthenticationService` (Scoped) - Handles authentication logic
- JWT Bearer authentication middleware - Reads tokens from cookies

### Cookie Configuration

**Access Token Cookie:**
- Name: `access_token`
- HttpOnly: `true`
- Secure: `true`
- SameSite: `Strict`
- Expires: 15 minutes

**Refresh Token Cookie:**
- Name: `refresh_token`
- HttpOnly: `true`
- Secure: `true`
- SameSite: `Strict`
- Expires: 7 days

## API Endpoints

### POST /api/Authentication/login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd"
}
```

**Response (200 OK):**
```json
{
  "message": "Logged in successfully",
  "email": "user@example.com",
  "isEmailConfirmed": true
}
```

**Cookies Set:** `access_token`, `refresh_token`

### POST /api/Authentication/refresh
**Request:** No body required (reads refresh_token from cookie)

**Response (200 OK):**
```json
{
  "message": "Token refreshed successfully",
  "email": "user@example.com",
  "isEmailConfirmed": true
}
```

**Cookies Set:** New `access_token`, new `refresh_token` (old refresh token revoked)

### POST /api/Authentication/logout
**Request:** No body required

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

**Cookies Cleared:** `access_token`, `refresh_token`

### GET /api/Authentication/user-info
**Authorization:** Requires valid JWT in `access_token` cookie

**Response (200 OK):**
```json
{
  "email": "user@example.com",
  "isEmailConfirmed": true
}
```

### GET /api/Authentication/external-login
**Query Parameters:**
- `provider`: "Google"
- `returnUrl`: Optional redirect URL after login

**Response:** Redirects to Google OAuth

### GET /api/Authentication/external-login-callback
**Internal:** Called by Google after OAuth
**Result:** Sets JWT cookies and redirects to frontend

## Frontend Integration

### Authentication Flow

1. **Login**:
```typescript
const response = await fetch('/api/Authentication/login', {
  method: 'POST',
  credentials: 'include', // Important!
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
})
// Cookies are automatically stored by browser
```

2. **Authenticated Requests**:
```typescript
const response = await fetch('/api/Authentication/user-info', {
  method: 'GET',
  credentials: 'include' // Sends cookies automatically
})
```

3. **Refresh Token**:
```typescript
const response = await fetch('/api/Authentication/refresh', {
  method: 'POST',
  credentials: 'include'
})
```

4. **Logout**:
```typescript
await fetch('/api/Authentication/logout', {
  method: 'POST',
  credentials: 'include'
})
// Cookies are automatically cleared
```

### Automatic Refresh Strategy

Implement client-side logic to:
1. Detect 401 responses
2. Call `/api/Authentication/refresh`
3. Retry original request
4. Redirect to login if refresh fails

**Example:**
```typescript
async function apiCall(url, options) {
  let response = await fetch(url, { ...options, credentials: 'include' })

  if (response.status === 401) {
    // Try to refresh
    const refreshResponse = await fetch('/api/Authentication/refresh', {
      method: 'POST',
      credentials: 'include'
    })

    if (refreshResponse.ok) {
      // Retry original request
      response = await fetch(url, { ...options, credentials: 'include' })
    } else {
      // Redirect to login
      window.location.href = '/login'
    }
  }

  return response
}
```

## Database Schema

### RefreshTokens Table
- `Id` (Guid) - Primary key
- `UserId` (string) - Foreign key to AspNetUsers
- `TokenHash` (string) - SHA256 hash of token
- `CreatedAt` (DateTime) - Creation timestamp
- `ExpiresAt` (DateTime) - Expiration date
- `RevokedAt` (DateTime?) - Revocation timestamp
- `RevokedReason` (string?) - Why revoked
- `ReplacedByTokenId` (Guid?) - ID of replacement token

**Indexes:**
- `TokenHash` (Unique)
- `UserId`
- `ExpiresAt`

## Security Considerations

### Token Generation
- Access tokens: HS256 JWT with user claims
- Refresh tokens: 64-byte cryptographically secure random value

### Token Storage
- Access tokens: Never stored in database (stateless)
- Refresh tokens: Hashed with SHA256 before storage

### Token Validation
- Access tokens: Validated on every request by JWT middleware
- Refresh tokens: Validated against database, must be active and not expired

### Attack Prevention
- **XSS**: HTTP-only cookies prevent JavaScript access
- **CSRF**: SameSite=Strict prevents cross-site requests
- **Token Replay**: Refresh token rotation prevents reuse
- **Token Theft**: Short access token lifetime limits damage window

## Troubleshooting

### "JWT Secret not configured" Error
Add `Jwt:Secret` to `appsettings.Development.json` with at least 32 characters.

### Cookies Not Being Set
1. Ensure frontend uses `credentials: 'include'` in fetch
2. Verify CORS allows credentials
3. Check Secure flag requires HTTPS in production

### 401 Unauthorized on Every Request
1. Verify `access_token` cookie is being sent
2. Check JWT is not expired
3. Verify JWT secret matches between token generation and validation

### Refresh Token Not Working
1. Check `refresh_token` cookie exists
2. Verify token hasn't been revoked or expired
3. Check database connection for token lookup

## Migration Notes

### From Cookie-Based Auth to JWT

**Breaking Changes:**
1. Authentication cookies removed (`LearnTree.Auth`)
2. `SignInManager` no longer used for JWT auth
3. Response DTOs changed (no more `refreshToken` in body)
4. Frontend must use `credentials: 'include'`

**Database:** No migration required, existing `RefreshTokens` table is reused.

**Frontend Changes Required:**
1. Remove localStorage token management
2. Add `credentials: 'include'` to all API calls
3. Remove manual token refresh scheduling
4. Update API client to read from cookies
5. Handle 401 errors with refresh logic

## Development Setup

1. Generate a strong JWT secret:
```bash
openssl rand -base64 32
```

2. Add to `appsettings.Development.json`:
```json
{
  "Jwt": {
    "Secret": "<generated-secret>",
    "Issuer": "LearnTreeAPI",
    "Audience": "LearnTreeClient",
    "AccessTokenExpirationMinutes": "15"
  }
}
```

3. Run backend:
```bash
dotnet run --project learntree.api
```

4. Test with curl:
```bash
# Login
curl -X POST https://localhost:5000/api/Authentication/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!@#"}' \
  -c cookies.txt

# Use authenticated endpoint
curl -X GET https://localhost:5000/api/Authentication/user-info \
  -b cookies.txt

# Refresh token
curl -X POST https://localhost:5000/api/Authentication/refresh \
  -b cookies.txt -c cookies.txt

# Logout
curl -X POST https://localhost:5000/api/Authentication/logout \
  -b cookies.txt
```
