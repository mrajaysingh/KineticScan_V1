const { scanTls } = require('./packages/scanner-core/dist/tls');
const { evaluateTls } = require('./packages/security-rules/dist/tls');

async function runTest() {
  try {
    const url = 'https://example.com';
    console.log(`Scanning TLS for ${url}...`);
    
    const response = await scanTls(url);
    console.log('Valid:', response.valid);
    console.log('Protocol:', response.protocol);
    console.log('Cipher:', response.cipher.name);
    if (response.certificate && response.certificate.valid_to) {
        console.log('Valid To:', response.certificate.valid_to);
    }
    
    const findings = evaluateTls(response);
    
    console.log('\nTLS Findings:', JSON.stringify(findings, null, 2));
    
  } catch (error) {
    console.error('Scan failed:', error);
  }
}

runTest();
