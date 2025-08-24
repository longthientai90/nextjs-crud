/**
 * Test script to verify API protection with JWT authentication
 * Tests both valid and invalid token scenarios
 */

import { generateToken } from '@/utils/jwt.js';

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Test data
const testUserId = '507f1f77bcf86cd799439011'; // Mock user ID
const testUsername = 'testuser';

// Generate a valid test token
const validToken = generateToken({ 
  userId: testUserId, 
  username: testUsername 
});

const invalidToken = 'invalid.jwt.token';

/**
 * Helper function to make API requests
 */
async function makeRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    const data = await response.json();
    return {
      status: response.status,
      data,
      success: response.ok
    };
  } catch (error) {
    return {
      status: 0,
      data: { error: error.message },
      success: false
    };
  }
}

/**
 * Test API protection scenarios
 */
async function testAPIProtection() {
  console.log('🧪 Testing API Protection with JWT Authentication\n');

  // Test 1: GET /api/topics without token (should fail)
  console.log('1. Testing GET /api/topics without token...');
  const test1 = await makeRequest('/api/topics');
  console.log(`   Status: ${test1.status}`);
  console.log(`   Expected: 401, Got: ${test1.status} ${test1.status === 401 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test1.data)}\n`);

  // Test 2: GET /api/topics with invalid token (should fail)
  console.log('2. Testing GET /api/topics with invalid token...');
  const test2 = await makeRequest('/api/topics', {
    headers: {
      'Authorization': `Bearer ${invalidToken}`
    }
  });
  console.log(`   Status: ${test2.status}`);
  console.log(`   Expected: 401, Got: ${test2.status} ${test2.status === 401 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test2.data)}\n`);

  // Test 3: GET /api/topics with valid token (should succeed)
  console.log('3. Testing GET /api/topics with valid token...');
  const test3 = await makeRequest('/api/topics', {
    headers: {
      'Authorization': `Bearer ${validToken}`
    }
  });
  console.log(`   Status: ${test3.status}`);
  console.log(`   Expected: 200, Got: ${test3.status} ${test3.status === 200 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test3.data)}\n`);

  // Test 4: POST /api/topics without token (should fail)
  console.log('4. Testing POST /api/topics without token...');
  const test4 = await makeRequest('/api/topics', {
    method: 'POST',
    body: JSON.stringify({
      title: 'Test Topic',
      description: 'Test Description'
    })
  });
  console.log(`   Status: ${test4.status}`);
  console.log(`   Expected: 401, Got: ${test4.status} ${test4.status === 401 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test4.data)}\n`);

  // Test 5: POST /api/topics with valid token (should succeed)
  console.log('5. Testing POST /api/topics with valid token...');
  const test5 = await makeRequest('/api/topics', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${validToken}`
    },
    body: JSON.stringify({
      title: 'Test Topic',
      description: 'Test Description'
    })
  });
  console.log(`   Status: ${test5.status}`);
  console.log(`   Expected: 201, Got: ${test5.status} ${test5.status === 201 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test5.data)}\n`);

  // Test 6: GET /api/topics/[id] without token (should fail)
  console.log('6. Testing GET /api/topics/[id] without token...');
  const testTopicId = '507f1f77bcf86cd799439012'; // Mock topic ID
  const test6 = await makeRequest(`/api/topics/${testTopicId}`);
  console.log(`   Status: ${test6.status}`);
  console.log(`   Expected: 401, Got: ${test6.status} ${test6.status === 401 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test6.data)}\n`);

  // Test 7: PUT /api/topics/[id] with valid token (should succeed)
  console.log('7. Testing PUT /api/topics/[id] with valid token...');
  const test7 = await makeRequest(`/api/topics/${testTopicId}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${validToken}`
    },
    body: JSON.stringify({
      newTitle: 'Updated Topic',
      newDescription: 'Updated Description'
    })
  });
  console.log(`   Status: ${test7.status}`);
  console.log(`   Expected: 200, Got: ${test7.status} ${test7.status === 200 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test7.data)}\n`);

  // Test 8: DELETE /api/topics with invalid token (should fail)
  console.log('8. Testing DELETE /api/topics with invalid token...');
  const test8 = await makeRequest(`/api/topics?id=${testTopicId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${invalidToken}`
    }
  });
  console.log(`   Status: ${test8.status}`);
  console.log(`   Expected: 401, Got: ${test8.status} ${test8.status === 401 ? '✅' : '❌'}`);
  console.log(`   Response: ${JSON.stringify(test8.data)}\n`);

  console.log('🏁 API Protection Testing Complete!');
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testAPIProtection().catch(console.error);
}

export { testAPIProtection };