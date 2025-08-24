import jwt from 'jsonwebtoken';

/**
 * Generate a JWT token with user payload
 * @param {Object} payload - User data to include in token
 * @returns {string} JWT token
 */
export function generateToken(payload) {
  try {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
    
    return jwt.sign(payload, secret, { expiresIn });
  } catch (error) {
    throw new Error(`Token generation failed: ${error.message}`);
  }
}

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
export function verifyToken(token) {
  try {
    const secret = process.env.JWT_SECRET;
    
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
    
    if (!token) {
      throw new Error('Token is required');
    }
    
    return jwt.verify(token, secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else if (error.name === 'NotBeforeError') {
      throw new Error('Token not active');
    } else {
      throw new Error(`Token verification failed: ${error.message}`);
    }
  }
}

/**
 * Extract JWT token from request headers
 * @param {Request} request - HTTP request object
 * @returns {string|null} JWT token or null if not found
 */
export function getTokenFromRequest(request) {
  try {
    // Check Authorization header
    const authHeader = request.headers.get('authorization');
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7); // Remove 'Bearer ' prefix
    }
    
    // Check for token in cookies as fallback
    const cookies = request.headers.get('cookie');
    if (cookies) {
      const tokenMatch = cookies.match(/token=([^;]+)/);
      if (tokenMatch) {
        return tokenMatch[1];
      }
    }
    
    return null;
  } catch (error) {
    throw new Error(`Token extraction failed: ${error.message}`);
  }
}

/**
 * Create a standardized error response for authentication failures
 * @param {string} message - Error message
 * @param {number} status - HTTP status code
 * @param {string} errorCode - Specific error code for client handling
 * @param {string} details - Additional error details
 * @returns {Response} HTTP response object
 */
export function createAuthErrorResponse(message, status = 401, errorCode = 'AUTHENTICATION_FAILED', details = null) {
  const errorResponse = {
    success: false,
    message,
    error: errorCode,
    timestamp: new Date().toISOString()
  };

  if (details) {
    errorResponse.details = details;
  }

  return new Response(
    JSON.stringify(errorResponse),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    }
  );
}

/**
 * Create a standardized success response
 * @param {Object} data - Response data
 * @param {string} message - Success message
 * @param {number} status - HTTP status code
 * @returns {Response} HTTP response object
 */
export function createSuccessResponse(data, message = 'Success', status = 200) {
  return new Response(
    JSON.stringify({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}