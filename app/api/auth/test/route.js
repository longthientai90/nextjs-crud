import { withAuth } from '@/middleware/auth';

/**
 * Test endpoint to verify JWT authentication middleware
 * This endpoint is protected and requires a valid JWT token
 */
async function handler(request, { user }) {
  try {
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Authentication successful',
        user: user,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Internal server error',
        error: error.message
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

// Export the handler wrapped with authentication middleware
export const GET = withAuth(handler);
export const POST = withAuth(handler);