const http = require('http');

function testEndpoint(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                resolve({ statusCode: res.statusCode, body });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function runTests() {
    try {
        console.log('Testing Root Endpoint...');
        const root = await testEndpoint('/');
        console.log('Root Status:', root.statusCode);
        console.log('Root Body:', root.body);

        console.log('\nTesting Login (Expected Failure)...');
        const login = await testEndpoint('/api/auth/login', 'POST', { email: 'bad@test.com', password: 'bad' });
        console.log('Login Status:', login.statusCode); // Expect 400 or 401 or 404
        console.log('Login Body:', login.body);

        if (root.statusCode === 200 && (login.statusCode === 400 || login.statusCode === 401)) {
            console.log('\n✅ VALIDATION SUCCESS: Server is reachable and processing requests.');
        } else {
            console.log('\n❌ VALIDATION FAILURE: Unexpected responses.');
        }

    } catch (e) {
        console.error('❌ VALIDATION ERROR:', e.message);
    }
}

runTests();
