const { safeFetch } = require('./packages/scanner-core/dist/http');
const { evaluateSecurityHeaders, evaluateCookies } = require('./packages/security-rules/dist/http');

async function runTest() {
  try {
    const url = 'http://mpgi.edu.in/';
    console.log(`Scanning ${url}...`);
    
    const response = await safeFetch(url);
    console.log('HTTP Status:', response.statusCode);
    console.log('Redirects:', response.redirects);
    
    const headerFindings = evaluateSecurityHeaders(response);
    const cookieFindings = evaluateCookies(response);
    
    console.log('\nHeader Findings:', JSON.stringify(headerFindings, null, 2));
    console.log('\nCookie Findings:', JSON.stringify(cookieFindings, null, 2));
    
  } catch (error) {
    console.error('Scan failed:', error);
  }
}

runTest();
