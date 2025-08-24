/**
 * Manual test script for JWT authentication middleware
 * This script demonstrates how the middleware works with different scenarios
 */

import { authenticateToken } from './auth.js';

// Mock request objects for testing
const createMockRequest = (authHeader = null, cookies = null) => {
  const headers = new Map();
  
  if (authHeader) {
    headers.set('authorization', authHeader);
  }
  
  if (cookies) {
    headers.set('cookie', cookies);
  }
  
  return {
    headers: {
      get: (key) => headers.get(key.toLowerCase())
    }
  };
};

// Test scenarios
const testScenarios = [
  {
    name: 'No token provided',
    request: createMockRequest(),
    expectedSuccess: false
  },
  {
    name: 'Invalid Bearer token format',
    request: createMockRequest('InvalidFormat'),
    expectedSuccess: false
  },
  {
    name: 'Bearer token with invalid JWT',
    request: createMockRequest('Bearer invalid.jwt.token'),
    expectedSuccess: false
  },
  {
    name: 'Token in cookies',
    request: createMockRequest(null, 'token=some.jwt.token; other=value'),
    expectedSuccess: false // Will fail due to invalid token, but tests extraction
  }
];

// Run tests
async function runTests() {
  console.log('🧪 Testing JWT Authentication Middleware\n');
  
  for (const scenario of testScenarios) {
    console.log(`Testing: ${scenario.name}`);
    
    try {
      const result = await authenticateToken(scenario.request);
      
      if (result.success === scenario.expectedSuccess) {
        console.log('✅ Test passed');
      } else {
        console.log('❌ Test failed - unexpected result');
      }
      
      if (!result.success && result.error) {
        console.log(`   Error: ${result.error.status} - Expected for this test`);
      }
      
    } catch (error) {
      console.log(`❌ Test failed with exception: ${error.message}`);
    }
    
    console.log('');
  }
  
  console.log('📝 Note: These tests verify middleware behavior with invalid tokens.');
  console.log('   To test with valid tokens, use the /api/auth/test endpoint after logging in.');
}

// Export for potential use in other test files
export { runTests, testScenarios };

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}