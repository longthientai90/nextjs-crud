// Imports

// Next.js imports
import { NextResponse } from 'next/server';

// Database imports
import connectMongoDB from '@/libs/mongodb';
import User from '@/models/user';

// Utility imports
import { generateToken } from '@/utils/jwt';

export async function POST(request) {
  try {
    // Parse request body with error handling
    let requestBody;
    try {
      requestBody = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid JSON format in request body',
          error: 'INVALID_JSON',
          details: 'Request body must be valid JSON'
        },
        { status: 400 }
      );
    }

    const { username, password } = requestBody;

    // Comprehensive input validation
    const validationErrors = [];
    
    if (!username) {
      validationErrors.push('Username is required');
    } else if (typeof username !== 'string') {
      validationErrors.push('Username must be a string');
    } else if (username.trim().length === 0) {
      validationErrors.push('Username cannot be empty');
    } else if (username.length < 3) {
      validationErrors.push('Username must be at least 3 characters long');
    } else if (username.length > 50) {
      validationErrors.push('Username cannot exceed 50 characters');
    }

    if (!password) {
      validationErrors.push('Password is required');
    } else if (typeof password !== 'string') {
      validationErrors.push('Password must be a string');
    } else if (password.length < 6) {
      validationErrors.push('Password must be at least 6 characters long');
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed',
          error: 'VALIDATION_ERROR',
          details: validationErrors
        },
        { status: 400 }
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

    // Find user by username with error handling
    let user;
    try {
      user = await User.findOne({ username: username.trim() });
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
          message: 'Invalid username or password',
          error: 'AUTHENTICATION_FAILED',
          details: 'The provided credentials are incorrect'
        },
        { status: 401 }
      );
    }

    // Verify password with error handling
    let isPasswordValid;
    try {
      isPasswordValid = await user.comparePassword(password);
    } catch (passwordError) {
      console.error('Password comparison error:', passwordError);
      return NextResponse.json(
        {
          success: false,
          message: 'Password verification failed',
          error: 'PASSWORD_ERROR',
          details: 'Unable to verify password'
        },
        { status: 500 }
      );
    }

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid username or password',
          error: 'AUTHENTICATION_FAILED',
          details: 'The provided credentials are incorrect'
        },
        { status: 401 }
      );
    }

    // Generate JWT token with error handling
    let token;
    try {
      const tokenPayload = {
        userId: user._id.toString(),
        username: user.username
      };
      token = generateToken(tokenPayload);
    } catch (tokenError) {
      console.error('Token generation error:', tokenError);
      return NextResponse.json(
        {
          success: false,
          message: 'Token generation failed',
          error: 'TOKEN_ERROR',
          details: 'Unable to generate authentication token'
        },
        { status: 500 }
      );
    }

    // Return success response with token
    return NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id.toString(),
          username: user.username
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Login API unexpected error:', error);

    // Handle different types of unexpected errors
    let errorMessage = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';
    let statusCode = 500;

    if (error.name === 'ValidationError') {
      errorMessage = 'Data validation failed';
      errorCode = 'VALIDATION_ERROR';
      statusCode = 400;
    } else if (error.name === 'MongoError' || error.name === 'MongooseError') {
      errorMessage = 'Database operation failed';
      errorCode = 'DATABASE_ERROR';
      statusCode = 503;
    } else if (error.name === 'SyntaxError') {
      errorMessage = 'Invalid request format';
      errorCode = 'INVALID_REQUEST';
      statusCode = 400;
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