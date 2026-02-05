const https = require('http'); // using http for localhost

const BASE_URL = 'http://localhost:3000/api';
let token = '';

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api' + path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          // Attempt to parse JSON, if not return generic object or string
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
            resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting API Verification ---');

  // 1. Test Login
  console.log('\n1. Testing Login...');
  try {
    const loginRes = await request('POST', '/login', { username: 'admin', password: 'admin123' });
    console.log(`Status: ${loginRes.status}`);
    if (loginRes.status === 200 && loginRes.body.token) {
      token = loginRes.body.token;
      console.log('Login Successful. Token received.');
    } else {
      console.error('Login Failed:', loginRes.body);
      process.exit(1);
    }
  } catch (err) {
    console.error('Request failed:', err);
  }

  // 2. Test Usage Tracking
  console.log('\n2. Testing Usage Tracking (POST /api/usage)...');
  try {
    const usageRes = await request('POST', '/usage', {
      userId: 'test_user_verification',
      feature: 'verification_script',
      action: 'run_test',
      metadata: { attempting: 'true' }
    });
    console.log(`Status: ${usageRes.status}`);
    console.log('Response:', usageRes.body);
  } catch (err) {
    console.error(err);
  }

  // 3. Test Admin Summary (Protected)
  console.log('\n3. Testing Admin Summary (GET /api/admin/usage/summary)...');
  try {
    const summaryRes = await request('GET', '/admin/usage/summary', null, { 'Authorization': `Bearer ${token}` });
    console.log(`Status: ${summaryRes.status}`);
    console.log('Response:', summaryRes.body);
  } catch (err) {
    console.error(err);
  }

  // 4. Test Admin By Feature (Protected)
  console.log('\n4. Testing Usage By Feature (GET /api/admin/usage/by-feature)...');
  try {
    const featureRes = await request('GET', '/admin/usage/by-feature', null, { 'Authorization': `Bearer ${token}` });
    console.log(`Status: ${featureRes.status}`);
    console.log('Response:', featureRes.body);
  } catch (err) {
    console.error(err);
  }

  console.log('\n--- Verification Complete ---');
}

// Wait for server to start if running via a manager, but here we assume server is running
// Or we can just include a small delay if we were spawning the server.
// Since I will run server in one shell and this script in another (or via background), this is fine.

runTests();
