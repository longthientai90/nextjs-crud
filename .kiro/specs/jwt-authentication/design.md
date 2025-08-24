# Design Document

## Overview

Hệ thống JWT Authentication sẽ được tích hợp vào ứng dụng Next.js hiện tại để bảo vệ các trang và API endpoints. Thiết kế sử dụng JWT tokens để xác thực người dùng, với localStorage để lưu trữ token phía client và middleware để bảo vệ API routes.

## Architecture

### Authentication Flow
```
1. User truy cập website → Check JWT token trong localStorage
2. Nếu không có token hoặc token hết hạn → Redirect đến /login
3. User nhập credentials → POST /api/auth/login
4. Server xác thực → Trả về JWT token
5. Client lưu token vào localStorage → Redirect đến trang chủ
6. Các API calls tiếp theo → Tự động gửi token trong Authorization header
7. Server middleware kiểm tra token → Cho phép hoặc từ chối request
```

### Security Model
- JWT tokens có thời gian hết hạn (24 giờ)
- Tokens được lưu trong localStorage (client-side)
- API endpoints được bảo vệ bằng middleware
- Automatic redirect khi token hết hạn

## Components and Interfaces

### Frontend Components

#### 1. LoginPage Component (`/app/login/page.jsx`)
- Form đăng nhập với username và password fields
- Validation và error handling
- API call đến `/api/auth/login`
- Redirect logic sau khi đăng nhập thành công

#### 2. AuthContext (`/contexts/AuthContext.js`)
- React Context để quản lý authentication state
- Cung cấp functions: login, logout, checkAuth
- Lưu trữ user info và authentication status

#### 3. ProtectedRoute Component (`/components/ProtectedRoute.jsx`)
- Higher-order component để bảo vệ các trang
- Kiểm tra JWT token và redirect nếu cần
- Wrap around các trang cần bảo vệ

#### 4. AuthGuard Hook (`/hooks/useAuthGuard.js`)
- Custom hook để kiểm tra authentication status
- Tự động redirect đến login nếu chưa đăng nhập
- Sử dụng trong các trang cần bảo vệ

### Backend Components

#### 1. User Model (`/models/user.js`)
```javascript
{
  username: String (unique, required),
  password: String (hashed, required),
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. Auth API Routes
- `POST /api/auth/login` - Xác thực và tạo JWT token
- `POST /api/auth/logout` - Invalidate token (optional)
- `GET /api/auth/verify` - Verify token validity

#### 3. JWT Middleware (`/middleware/auth.js`)
- Kiểm tra JWT token trong Authorization header
- Decode và verify token
- Thêm user info vào request object
- Return 401 nếu token không hợp lệ

#### 4. JWT Utilities (`/utils/jwt.js`)
- `generateToken(payload)` - Tạo JWT token
- `verifyToken(token)` - Verify và decode token
- `getTokenFromRequest(request)` - Extract token từ request headers

## Data Models

### User Schema
```javascript
const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  }
}, {
  timestamps: true
});
```

### JWT Token Payload
```javascript
{
  userId: ObjectId,
  username: String,
  iat: Number, // issued at
  exp: Number  // expiration time
}
```

### API Response Formats

#### Login Success Response
```javascript
{
  success: true,
  token: "jwt.token.here",
  user: {
    id: "user_id",
    username: "username"
  }
}
```

#### Error Response
```javascript
{
  success: false,
  message: "Error message",
  error: "Detailed error info"
}
```

## Error Handling

### Client-Side Error Handling
1. **Network Errors**: Hiển thị thông báo "Không thể kết nối đến server"
2. **Invalid Credentials**: Hiển thị "Tên đăng nhập hoặc mật khẩu không đúng"
3. **Token Expired**: Tự động redirect đến login page
4. **Validation Errors**: Hiển thị lỗi validation cho từng field

### Server-Side Error Handling
1. **401 Unauthorized**: Token không hợp lệ hoặc hết hạn
2. **400 Bad Request**: Dữ liệu đầu vào không hợp lệ
3. **500 Internal Server Error**: Lỗi server hoặc database
4. **404 Not Found**: User không tồn tại

### Error Response Middleware
- Standardized error response format
- Logging errors cho debugging
- Không expose sensitive information

## Testing Strategy

### Unit Tests
1. **JWT Utilities Tests**
   - Test token generation và verification
   - Test token expiration handling
   - Test invalid token scenarios

2. **Auth API Tests**
   - Test login với valid/invalid credentials
   - Test token response format
   - Test error handling scenarios

3. **Middleware Tests**
   - Test token validation logic
   - Test request modification (adding user info)
   - Test unauthorized access scenarios

### Integration Tests
1. **Authentication Flow Tests**
   - Test complete login flow từ frontend đến backend
   - Test protected route access
   - Test automatic logout khi token hết hạn

2. **API Protection Tests**
   - Test protected API endpoints với valid tokens
   - Test API access denial với invalid tokens
   - Test token refresh scenarios

### Frontend Tests
1. **Component Tests**
   - Test LoginPage form submission
   - Test error message display
   - Test redirect behavior

2. **Context Tests**
   - Test AuthContext state management
   - Test login/logout functions
   - Test authentication state persistence

## Implementation Dependencies

### New Dependencies Required
```json
{
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3"
}
```

### Environment Variables
```
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
```

## Security Considerations

1. **Password Security**: Sử dụng bcrypt để hash passwords
2. **JWT Secret**: Sử dụng strong, random JWT secret key
3. **Token Storage**: localStorage có thể bị XSS attacks, nhưng đơn giản cho demo
4. **HTTPS**: Nên sử dụng HTTPS trong production
5. **Token Expiration**: Tokens có thời gian hết hạn để giảm thiểu rủi ro
6. **Input Validation**: Validate tất cả inputs trước khi xử lý

## Migration Strategy

1. **Database Setup**: Tạo User collection với admin user mặc định
2. **API Protection**: Thêm middleware vào existing API routes
3. **Frontend Integration**: Wrap existing pages với authentication guards
4. **Testing**: Test thoroughly trước khi deploy

## Performance Considerations

1. **Token Verification**: JWT verification là stateless và nhanh
2. **Database Queries**: Minimize database calls trong middleware
3. **Client Storage**: localStorage access là synchronous và nhanh
4. **API Response Size**: Keep JWT payload minimal