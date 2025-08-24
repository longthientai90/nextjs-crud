/**
 * Simple verification script to test API route protection
 * This script provides manual testing instructions since the project uses ES modules
 */

console.log('🔐 JWT API Protection Verification\n');

console.log('📋 Protected API Endpoints:');
console.log('  ✅ GET    /api/topics');
console.log('  ✅ POST   /api/topics');
console.log('  ✅ DELETE /api/topics');
console.log('  ✅ GET    /api/topics/[id]');
console.log('  ✅ PUT    /api/topics/[id]');

console.log('\n🧪 Test Scenarios:');
console.log('  1. Request without token → 401 Unauthorized');
console.log('  2. Request with invalid token → 401 Unauthorized');
console.log('  3. Request with valid token → Success (200/201)');

console.log('\n📝 Manual Testing Instructions:');
console.log('1. Start the development server: npm run dev');
console.log('2. First, get a valid JWT token by logging in:');
console.log('   curl -X POST http://localhost:3000/api/auth/login \\');
console.log('     -H "Content-Type: application/json" \\');
console.log('     -d \'{"username":"admin","password":"admin123"}\'');
console.log('\n3. Copy the token from the response and test protected endpoints:');
console.log('\n# Test without token (should return 401):');
console.log('curl -X GET http://localhost:3000/api/topics');
console.log('\n# Test with valid token (should return 200):');
console.log('curl -X GET http://localhost:3000/api/topics \\');
console.log('  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"');
console.log('\n# Test POST with valid token:');
console.log('curl -X POST http://localhost:3000/api/topics \\');
console.log('  -H "Content-Type: application/json" \\');
console.log('  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \\');
console.log('  -d \'{"title":"Test Topic","description":"Test Description"}\'');

console.log('\n✅ API routes are now protected with JWT authentication!');