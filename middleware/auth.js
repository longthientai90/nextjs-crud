import { verifyToken, getTokenFromRequest, createAuthErrorResponse } from '@/utils/jwt';
import connectMongoDB from '@/libs/mongodb';
import User from '@/models/user';

/**
 * JWT Authentication Middleware
 * Extracts and verifies JWT tokens from requests
 * Adds user information to request when token is valid
 * Returns 401 Unauthorized for invalid/missing tokens
 */
export async function authenticateToken(request) {
  try {
    // Extract token from request headers with error handling
    let token;
    try {
      token = getTokenFromRequest(request);
    } catch (extractError) {
      console.error('Token extraction error:', extractError);
      return {
        success: false,
        error: createAuthErrorResponse(
          'Failed to extract token from request', 
          400, 
          'TOKEN_EXTRACTION_ERROR',
          'Unable to read authorization header'
        )
      };
    }
    
    if (!token) {
      return {
        success: false,
        error: createAuthErrorResponse(
          'Access token is required', 
          401, 
          'MISSING_TOKEN',
          'Authorization header with Bearer token is required'
        )
      };
    }

    // Verify the JWT token with detailed error handling
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (verifyError) {
      console.error('Token verification error:', verifyError);
      
      let errorMessage = 'Token verification failed';
      let errorCode = 'TOKEN_INVALID';
      let statusCode = 401;
      let details = 'Please login again to get a new token';
      
      if (verifyError.message.includes('expired')) {
        errorMessage = 'Token has expired';
        errorCode = 'TOKEN_EXPIRED';
      } else if (verifyError.message.includes('invalid') || verifyError.message.includes('Invalid')) {
        errorMessage = 'Invalid token format';
        errorCode = 'TOKEN_INVALID';
      } else if (verifyError.message.includes('not active')) {
        errorMessage = 'Token is not yet active';
        errorCode = 'TOKEN_NOT_ACTIVE';
      } else if (verifyError.message.includes('JWT_SECRET')) {
        errorMessage = 'Server configuration error';
        errorCode = 'SERVER_CONFIG_ERROR';
        statusCode = 500;
        details = 'Authentication service is misconfigured';
      }
      
      return {
        success: false,
        error: createAuthErrorResponse(errorMessage, statusCode, errorCode, details)
      };
    }

    // Validate token payload
    if (!decoded.userId) {
      return {
        success: false,
        error: createAuthErrorResponse(
          'Invalid token payload', 
          401, 
          'TOKEN_PAYLOAD_INVALID',
          'Token does not contain required user information'
        )
      };
    }

    // Connect to database to get user information with error handling
    try {
      await connectMongoDB();
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return {
        success: false,
        error: createAuthErrorResponse(
          'Database connection failed', 
          503, 
          'DATABASE_ERROR',
          'Unable to connect to database'
        )
      };
    }
    
    // Find user by ID from token payload with error handling
    let user;
    try {
      user = await User.findById(decoded.userId).select('-password');
    } catch (dbError) {
      console.error('Database query error:', dbError);
      return {
        success: false,
        error: createAuthErrorResponse(
          'Database query failed', 
          503, 
          'DATABASE_ERROR',
          'Unable to query user data'
        )
      };
    }
    
    if (!user) {
      return {
        success: false,
        error: createAuthErrorResponse(
          'User account no longer exists', 
          401, 
          'USER_NOT_FOUND',
          'The user associated with this token was not found'
        )
      };
    }

    // Return success with user information
    return {
      success: true,
      user: {
        id: user._id,
        username: user.username,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    };

  } catch (error) {
    console.error('Authentication middleware unexpected error:', error);
    
    // Handle different types of unexpected errors
    let errorMessage = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';
    let statusCode = 500;
    let details = 'An unexpected error occurred during authentication';

    if (error.name === 'CastError') {
      errorMessage = 'Invalid user ID format';
      errorCode = 'INVALID_USER_ID';
      statusCode = 400;
      details = 'The user ID in the token is not valid';
    } else if (error.name === 'MongoError' || error.name === 'MongooseError') {
      errorMessage = 'Database operation failed';
      errorCode = 'DATABASE_ERROR';
      statusCode = 503;
      details = 'Database service is temporarily unavailable';
    }

    return {
      success: false,
      error: createAuthErrorResponse(errorMessage, statusCode, errorCode, details)
    };
  }
}

/**
 * Higher-order function to wrap API route handlers with authentication
 * @param {Function} handler - The API route handler function
 * @returns {Function} Wrapped handler with authentication
 */
export function withAuth(handler) {
  return async function authenticatedHandler(request, context) {
    // Authenticate the request
    const authResult = await authenticateToken(request);
    
    if (!authResult.success) {
      return authResult.error;
    }

    // Add user information to the context for the handler
    const enhancedContext = {
      ...context,
      user: authResult.user
    };

    // Call the original handler with authenticated context
    return handler(request, enhancedContext);
  };
}

/**
 * Middleware function for Next.js API routes
 * Can be used directly in API route files
 */
export async function authMiddleware(request, response, next) {
  const authResult = await authenticateToken(request);
  
  if (!authResult.success) {
    return authResult.error;
  }

  // Add user to request object for compatibility with traditional middleware pattern
  request.user = authResult.user;
  
  if (next) {
    return next();
  }
  
  return authResult;
}