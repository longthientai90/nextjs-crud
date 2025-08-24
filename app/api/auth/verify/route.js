// Imports

// Next.js imports
import { NextResponse } from 'next/server';

// Database imports
import connectMongoDB from '@/libs/mongodb';
import User from '@/models/user';

// Utility imports
import { verifyToken, getTokenFromRequest } from '@/utils/jwt';

export async function GET(request) {
  try {
    // Extract token from request with error handling
    let token;
    try {
      token = getTokenFromRequest(request);
    } catch (extractError) {
      console.error('Token extraction error:', extractError);
      return NextResponse.json(
        {
          success: false,
          message: 'Failed to extract token from request',
          error: 'TOKEN_EXTRACTION_ERROR',
          details: 'Unable to read authorization header'
        },
        { status: 400 }
      );
    }
    
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Access token is required',
          error: 'MISSING_TOKEN',
          details: 'Authorization header with Bearer token is required'
        },
        { status: 401 }
      );
    }

    // Verify token with detailed error handling
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (verifyError) {
      console.error('Token verification error:', verifyError);
      
      let errorMessage = 'Token verification failed';
      let errorCode = 'TOKEN_INVALID';
      let statusCode = 401;
      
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
      }
      
      return NextResponse.json(
        {
          success: false,
          message: errorMessage,
          error: errorCode,
          details: 'Please login again to get a new token'
        },
        { status: statusCode }
      );
    }

    // Validate token payload
    if (!decoded.userId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid token payload',
          error: 'TOKEN_PAYLOAD_INVALID',
          details: 'Token does not contain required user information'
        },
        { status: 401 }
      );
    }
    
    // Connect to database with error handling
    try {
      await connectMongoDB();
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return NextResponse.json(
        {
          success: false,
          message: 'Database connection failed',
          error: 'DATABASE_ERROR',
          details: 'Unable to connect to database'
        },
        { status: 503 }
      );
    }

    // Find user to ensure they still exist
    let user;
    try {
      user = await User.findById(decoded.userId).select('-password');
    } catch (dbError) {
      console.error('Database query error:', dbError);
      return NextResponse.json(
        {
          success: false,
          message: 'Database query failed',
          error: 'DATABASE_ERROR',
          details: 'Unable to query user data'
        },
        { status: 503 }
      );
    }

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'User account no longer exists',
          error: 'USER_NOT_FOUND',
          details: 'The user associated with this token was not found'
        },
        { status: 401 }
      );
    }

    // Return user info if token is valid
    return NextResponse.json(
      {
        success: true,
        message: 'Token is valid',
        user: {
          id: user._id.toString(),
          username: user.username,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
        tokenInfo: {
          issuedAt: new Date(decoded.iat * 1000),
          expiresAt: new Date(decoded.exp * 1000)
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Token verification API unexpected error:', error);
    
    // Handle different types of unexpected errors
    let errorMessage = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';
    let statusCode = 500;

    if (error.name === 'CastError') {
      errorMessage = 'Invalid user ID format';
      errorCode = 'INVALID_USER_ID';
      statusCode = 400;
    } else if (error.name === 'MongoError' || error.name === 'MongooseError') {
      errorMessage = 'Database operation failed';
      errorCode = 'DATABASE_ERROR';
      statusCode = 503;
    }

    return NextResponse.json(
      {
        success: false,
        message: errorMessage,
        error: errorCode,
        details: process.env.NODE_ENV === 'development' ? error.message : 'An unexpected error occurred'
      },
      { status: statusCode }
    );
  }
}