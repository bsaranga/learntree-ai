# Frontend Authentication Update Summary

## Changes Made

The frontend has been updated to work with the new backend JWT cookie-based authentication mechanism.

### Key Backend Authentication Changes

1. **JWT-based authentication** with access tokens and refresh tokens
2. **HttpOnly cookies** for token storage (more secure than localStorage)
   - `access_token` cookie: 15-minute lifetime
   - `refresh_token` cookie: 7-day lifetime
3. **Token rotation** on refresh (old refresh token revoked when new one issued)
4. **SameSite=Strict** cookie policy
5. **No tokens in response body** - tokens are set as cookies by the backend

### Frontend Updates

#### 1. Token Storage (`frontend/src/lib/token-storage.ts`)

**Before:**
- Stored refresh tokens in localStorage
- Tracked token expiry times
- Managed tokens directly from response bodies

**After:**
- Tracks authentication state in localStorage (not actual tokens)
- Tokens are managed entirely by browser as HttpOnly cookies
- Tracks last refresh timestamp for scheduled refresh logic

#### 2. Authentication Hooks (`frontend/src/lib/api/auth.ts`)

**Before:**
- Expected `refreshToken` and `expiresAt` fields in login/refresh responses
- Sent refresh token in request body
- Stored tokens from response body

**After:**
- Login/refresh responses only contain `message`, `email`, `isEmailConfirmed`
- Refresh endpoint called with empty body (backend reads from cookie)
- Updates local authentication state after successful operations

#### 3. API Client (`frontend/src/lib/api/client.ts`)

- Already configured with `credentials: 'include'` for cookie support
- Auto-refresh on 401 errors continues to work
- No changes needed

#### 4. New Index Export (`frontend/src/lib/api/index.ts`)

Created barrel export file for cleaner imports across the application.

## Critical Issue: SameSite Cookie Configuration

### The Problem

The backend is currently configured with `SameSite=Strict` for authentication cookies. This means cookies will **only** be sent with same-site requests. Since the frontend runs on `https://localhost:3000` and the backend runs on `https://localhost:3001`, they are considered **cross-site** (different ports = different origins).

**Result:** Cookies will not be sent with API requests, and authentication will fail.

### The Solution

The backend needs to update its cookie configuration in `backend/learntree.infrastructure/Services/Authentication/AuthenticationService.cs`:

**Current (lines 407-440):**
```csharp
var cookieOptions = new CookieOptions
{
    HttpOnly = true,
    Secure = true,
    SameSite = SameSiteMode.Strict,  // ❌ This prevents cross-origin cookies
    Path = "/"
};
```

**Required Change:**
```csharp
var cookieOptions = new CookieOptions
{
    HttpOnly = true,
    Secure = true,
    SameSite = SameSiteMode.None,  // ✅ Allows cross-origin cookies (HTTPS required)
    Path = "/"
};
```

### Alternative Solutions

1. **Use SameSite=Lax** (less secure but simpler)
   - Works for GET requests but not POST
   - Not recommended for authentication

2. **Deploy frontend and backend on same domain** (production approach)
   - Frontend: `https://example.com`
   - Backend: `https://example.com/api`
   - Use reverse proxy (nginx, etc.)
   - SameSite=Strict works in this case

3. **Use same port with path-based routing** (development simplification)
   - Configure Vite proxy to forward `/api/*` to backend
   - Both frontend and backend appear on same origin

## Configuration Summary

### Frontend Configuration

- **URL:** `https://localhost:3000` (Vite dev server with HTTPS)
- **API URL:** `https://localhost:3001` (from `.env`)
- **Certificate:** ASP.NET Core dev certificate (shared with backend)

### Backend Configuration

- **URL:** `https://localhost:3001`
- **CORS:** Configured for `https://localhost:3000` with credentials
- **Cookies:** HttpOnly, Secure, SameSite=Strict (needs to be changed to None)

### Required Backend Update

File: `backend/learntree.infrastructure/Services/Authentication/AuthenticationService.cs`

Lines to update:
- Line 417: Change `SameSite = SameSiteMode.Strict` to `SameSite = SameSiteMode.None`
- Line 426: Change `SameSite = SameSiteMode.Strict` to `SameSite = SameSiteMode.None`
- Line 436: Change `SameSite = SameSiteMode.Strict` to `SameSite = SameSiteMode.None`

## Testing the Authentication Flow

After updating the backend SameSite configuration:

1. **Start Backend:**
   ```bash
   cd backend
   dotnet run --project learntree.api/learntree.api.csproj
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Login:**
   - Navigate to `https://localhost:3000/login`
   - Enter credentials and login
   - Check browser DevTools > Application > Cookies
   - You should see `access_token` and `refresh_token` cookies

4. **Test Protected Routes:**
   - Navigate to a protected route (e.g., `/dashboard`)
   - Should see user info fetched successfully

5. **Test Auto-Refresh:**
   - Wait 10 minutes (scheduled refresh interval)
   - Check Network tab for automatic refresh request
   - New cookies should be set

6. **Test Logout:**
   - Click logout
   - Cookies should be cleared
   - Should redirect to login page

## Additional Notes

- The frontend scheduled refresh runs every 10 minutes (when tokens are ~5 minutes from expiry)
- Access tokens expire after 15 minutes
- Refresh tokens expire after 7 days
- All token management is handled by the backend via HttpOnly cookies
- Frontend only tracks authentication state in localStorage for UI purposes
