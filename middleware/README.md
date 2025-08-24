# JWT Authentication Middleware

This middleware provides JWT token authentication for API routes in the Next.js application.

## Features

- Extracts JWT tokens from Authorization header (Bearer token) or cookies
- Verifies token validity and expiration
- Fetches user information from database
- Returns standardized error responses for authentication failures
- Provides user information to protected route handlers

## Usage

### Using withAuth Higher-Order Function

The recommended way to protect API routes:

```javascript
import { withAuth } from '@/middleware/auth';

async function handler(request, { user }) {
  // Your protected route logic here
  // user object contains: { id, username, createdAt, updatedAt }
  
  return new Response(JSON.stringify({
    message: 'Protected data',
    user: user
  }));
}

// Export protected routes
export const GET = withAuth(handler);
export const POST = withAuth(handler);
```

### Using authenticateToken Function Directly

For more control over the authentication flow:

```javascript
import { authenticateToken } from '@/middleware/auth';

export async function GET(request) {
  const authResult = await authenticateToken(request);
  
  if (!authResult.success) {
    return authResult.error; // Returns 401 response
  }
  
  const user = authResult.user;
  // Your protected logic here
}
```

## Authentication Flow

1. Middleware extracts JWT token from `Authorization: Bearer <token>` header
2. Token is verified using JWT secret
3. User information is fetched from database using token's userId
4. If successful, user object is passed to route handler
5. If failed, 401 Unauthorized response is returned

## Error Responses

The middleware returns standardized error responses:

```javascript
{
  success: false,
  message: "Error description",
  error: "Authentication failed"
}
```

Common error scenarios:
- Missing token: 401 "Access token is required"
- Invalid token: 401 "Invalid token"
- Expired token: 401 "Token has expired"
- User not found: 401 "User not found"
- Server error: 500 "Internal server error"

## User Object Structure

When authentication succeeds, the user object contains:

```javascript
{
  id: "user_id_string",
  username: "username",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

## Requirements Satisfied

- ✅ 6.1: Middleware checks JWT token in Authorization header
- ✅ 6.2: Valid tokens allow request continuation with user info
- ✅ 6.3: Invalid/missing/expired tokens return 401 Unauthorized
- ✅ 6.4: User ID is available in API handlers after authentication