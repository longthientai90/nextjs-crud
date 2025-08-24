# Implementation Plan

- [x] 1. Setup project dependencies and environment





  - Install required packages: jsonwebtoken, bcryptjs
  - Add JWT_SECRET and JWT_EXPIRES_IN to environment variables
  - _Requirements: 5.2, 6.1_

- [x] 2. Create User model and database utilities





  - Create User mongoose model with username/password schema
  - Add password hashing middleware to User schema
  - Create default admin user seeding utility
  - _Requirements: 5.1, 5.2_

- [x] 3. Implement JWT utility functions





  - Create JWT utility functions for token generation and verification
  - Implement token extraction from request headers
  - Add error handling for invalid/expired tokens
  - _Requirements: 5.2, 6.3_

- [x] 4. Create authentication API endpoints





- [x] 4.1 Implement login API endpoint


  - Create POST /api/auth/login route handler
  - Add username/password validation and authentication logic
  - Generate and return JWT token on successful login
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 4.2 Implement token verification API endpoint


  - Create GET /api/auth/verify route to check token validity
  - Return user info if token is valid
  - _Requirements: 6.1, 6.2_

- [x] 5. Create JWT authentication middleware





  - Implement middleware to extract and verify JWT tokens
  - Add user information to request object when token is valid
  - Return 401 Unauthorized for invalid/missing tokens
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 6. Protect existing API routes with authentication





  - Apply JWT middleware to existing topic API routes
  - Update topic routes to handle authenticated requests
  - Test API protection with valid and invalid tokens
  - _Requirements: 4.1, 4.2, 6.1, 6.2_

- [x] 7. Create authentication context and utilities





- [x] 7.1 Implement AuthContext for state management


  - Create React context for authentication state
  - Implement login, logout, and checkAuth functions
  - Add localStorage token management
  - _Requirements: 2.1, 3.1, 4.1_

- [x] 7.2 Create authentication hook


  - Implement useAuthGuard custom hook
  - Add automatic redirect logic for unauthenticated users
  - Handle token expiration scenarios
  - _Requirements: 1.1, 1.3, 4.3_

- [x] 8. Create login page and form





- [x] 8.1 Implement login page component


  - Create login page with username/password form
  - Add form validation and error handling
  - Implement login API call and token storage
  - _Requirements: 2.1, 2.2, 2.3, 2.4_



- [x] 8.2 Add login page routing









  - Create /login route in Next.js app directory
  - Add redirect logic for authenticated users
  - _Requirements: 1.2, 2.3_

- [-] 9. Implement route protection



- [x] 9.1 Create ProtectedRoute component


  - Implement higher-order component for route protection
  - Add authentication checking and redirect logic
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 9.2 Protect existing pages with authentication


  - Wrap main pages with ProtectedRoute component
  - Test automatic redirect to login for unauthenticated users
  - _Requirements: 1.1, 1.2_

- [x] 10. Add logout functionality





- [x] 10.1 Implement logout function


  - Add logout function to AuthContext
  - Clear JWT token from localStorage
  - Redirect to login page after logout
  - _Requirements: 3.1, 3.2_

- [x] 10.2 Add logout button to navbar


  - Update existing Navbar component with logout button
  - Show logout button only for authenticated users
  - _Requirements: 3.3_

- [-] 11. Implement automatic token handling for API calls



- [x] 11.1 Create API client utility


  - Create utility function to automatically add JWT token to API requests
  - Handle 401 responses with automatic redirect to login
  - _Requirements: 4.1, 4.2, 4.3_

- [ ] 11.2 Update existing API calls to use authenticated client


  - Replace existing fetch calls with authenticated API client
  - Test API calls with valid and expired tokens
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 12. Add comprehensive error handling





- [x] 12.1 Implement client-side error handling


  - Add error states and messages for login form
  - Handle network errors and display appropriate messages
  - _Requirements: 2.2, 2.4_

- [x] 12.2 Implement server-side error handling


  - Add standardized error responses for auth APIs
  - Implement proper HTTP status codes for different error scenarios
  - _Requirements: 5.3, 6.3_

- [ ] 13. Create initial admin user and test authentication flow
  - Create database seeding script for default admin user
  - Test complete authentication flow from login to API access
  - Verify token expiration and automatic logout behavior
  - _Requirements: 2.1, 2.3, 1.3, 3.2_