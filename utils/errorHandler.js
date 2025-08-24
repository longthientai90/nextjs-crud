/**
 * Comprehensive error handling utilities for authentication and API endpoints
 */

import { NextResponse } from 'next/server';

/**
 * Standard error codes for consistent error handling
 */
export const ERROR_CODES = {
  // Authentication errors
  MISSING_TOKEN: 'MISSING_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  TOKEN_NOT_ACTIVE: 'TOKEN_NOT_ACTIVE',
  TOKEN_EXTRACTION_ERROR: 'TOKEN_EXTRACTION_ERROR',
  TOKEN_PAYLOAD_INVALID: 'TOKEN_PAYLOAD_INVALID',
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  
  // User errors
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  INVALID_USER_ID: 'INVALID_USER_ID',
  
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_JSON: 'INVALID_JSON',
  INVALID_REQUEST: 'INVALID_REQUEST',
  
  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  
  // Server errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVER_CONFIG_ERROR: 'SERVER_CONFIG_ERROR',
  TOKEN_ERROR: 'TOKEN_ERROR',
  PASSWORD_ERROR: 'PASSWORD_ERROR'
};

/**
 * Standard HTTP status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
};

/**
 * Create a standardized error response
 * @param {string} message - Human-readable error message
 * @param {string} errorCode - Machine-readable error code
 * @param {number} statusCode - HTTP status code
 * @param {string|Array} details - Additional error details
 * @returns {NextResponse} Standardized error response
 */
export function createErrorResponse(message, errorCode, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, details = null) {
  const errorResponse = {
    success: false,
    message,
    error: errorCode,
    timestamp: new Date().toISOString()
  };

  if (details) {
    errorResponse.details = details;
  }

  // Add request ID for debugging in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.requestId = Math.random().toString(36).substring(2, 15);
  }

  return NextResponse.json(errorResponse, { 
    status: statusCode,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
}

/**
 * Create a standardized success response
 * @param {Object} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {NextResponse} Standardized success response
 */
export function createSuccessResponse(data, message = 'Success', statusCode = HTTP_STATUS.OK) {
  return NextResponse.json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  }, { status: statusCode });
}

/**
 * Handle authentication-specific errors
 * @param {Error} error - The error object
 * @returns {NextResponse} Appropriate error response
 */
export function handleAuthError(error) {
  console.error('Authentication error:', error);

  if (error.message.includes('expired')) {
    return createErrorResponse(
      'Token has expired',
      ERROR_CODES.TOKEN_EXPIRED,
      HTTP_STATUS.UNAUTHORIZED,
      'Please login again to get a new token'
    );
  }

  if (error.message.includes('invalid') || error.message.includes('Invalid')) {
    return createErrorResponse(
      'Invalid token format',
      ERROR_CODES.TOKEN_INVALID,
      HTTP_STATUS.UNAUTHORIZED,
      'Please login again to get a new token'
    );
  }

  if (error.message.includes('not active')) {
    return createErrorResponse(
      'Token is not yet active',
      ERROR_CODES.TOKEN_NOT_ACTIVE,
      HTTP_STATUS.UNAUTHORIZED,
      'Please wait and try again'
    );
  }

  if (error.message.includes('JWT_SECRET')) {
    return createErrorResponse(
      'Server configuration error',
      ERROR_CODES.SERVER_CONFIG_ERROR,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      'Authentication service is misconfigured'
    );
  }

  // Default authentication error
  return createErrorResponse(
    'Authentication failed',
    ERROR_CODES.AUTHENTICATION_FAILED,
    HTTP_STATUS.UNAUTHORIZED,
    'Please check your credentials and try again'
  );
}

/**
 * Handle database-specific errors
 * @param {Error} error - The error object
 * @returns {NextResponse} Appropriate error response
 */
export function handleDatabaseError(error) {
  console.error('Database error:', error);

  if (error.name === 'CastError') {
    return createErrorResponse(
      'Invalid data format',
      ERROR_CODES.INVALID_USER_ID,
      HTTP_STATUS.BAD_REQUEST,
      'The provided ID format is not valid'
    );
  }

  if (error.name === 'ValidationError') {
    const validationErrors = Object.values(error.errors).map(err => err.message);
    return createErrorResponse(
      'Data validation failed',
      ERROR_CODES.VALIDATION_ERROR,
      HTTP_STATUS.BAD_REQUEST,
      validationErrors
    );
  }

  if (error.name === 'MongoError' || error.name === 'MongooseError') {
    return createErrorResponse(
      'Database operation failed',
      ERROR_CODES.DATABASE_ERROR,
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      'Database service is temporarily unavailable'
    );
  }

  // Default database error
  return createErrorResponse(
    'Database operation failed',
    ERROR_CODES.DATABASE_ERROR,
    HTTP_STATUS.SERVICE_UNAVAILABLE,
    'Unable to complete database operation'
  );
}

/**
 * Handle validation errors
 * @param {Array} validationErrors - Array of validation error messages
 * @returns {NextResponse} Validation error response
 */
export function handleValidationError(validationErrors) {
  return createErrorResponse(
    'Validation failed',
    ERROR_CODES.VALIDATION_ERROR,
    HTTP_STATUS.BAD_REQUEST,
    validationErrors
  );
}

/**
 * Handle unexpected errors with appropriate logging and response
 * @param {Error} error - The error object
 * @param {string} context - Context where the error occurred
 * @returns {NextResponse} Generic error response
 */
export function handleUnexpectedError(error, context = 'Unknown') {
  console.error(`Unexpected error in ${context}:`, error);

  // Don't expose internal error details in production
  const details = process.env.NODE_ENV === 'development' 
    ? error.message 
    : 'An unexpected error occurred';

  return createErrorResponse(
    'Internal server error',
    ERROR_CODES.INTERNAL_ERROR,
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    details
  );
}

/**
 * Validate request body and return validation errors if any
 * @param {Object} body - Request body to validate
 * @param {Object} schema - Validation schema
 * @returns {Array} Array of validation errors (empty if valid)
 */
export function validateRequestBody(body, schema) {
  const errors = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = body[field];

    if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      errors.push(`${field} is required`);
      continue;
    }

    if (value && rules.type && typeof value !== rules.type) {
      errors.push(`${field} must be a ${rules.type}`);
      continue;
    }

    if (value && rules.minLength && value.length < rules.minLength) {
      errors.push(`${field} must be at least ${rules.minLength} characters long`);
      continue;
    }

    if (value && rules.maxLength && value.length > rules.maxLength) {
      errors.push(`${field} cannot exceed ${rules.maxLength} characters`);
      continue;
    }

    if (value && rules.pattern && !rules.pattern.test(value)) {
      errors.push(`${field} format is invalid`);
      continue;
    }
  }

  return errors;
}