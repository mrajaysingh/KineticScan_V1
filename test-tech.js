const { safeFetch } = require('./packages/scanner-core/dist/http');
const { extractTechnologies } = require('./packages/scanner-core/dist/tech');
const { evaluateTechnology } = require('./packages/security-rules/dist/tech');

async function runTest() {
  try {
    const url = 'https://example.com';
    console.log(`Scanning Technology for ${url}...`);
    
    // example.com doesn't have much tech, so we will use safeFetch but override the body to test parsing.
    const response = await safeFetch(url);
    response.headers['server'] = 'nginx/1.24.0';
    response.headers['x-powered-by'] = 'Express';
    response.body = `
      <html>
        <head>
          <meta name="generator" content="WordPress 6.2">
          <script src="https://code.jquery.com/jquery-1.12.4.min.js"></script>
        </head>
        <body>
          <div id="__next"></div>
        </body>
      </html>
    `;
    
    const technologies = extractTechnologies(response);
    console.log('\nDetected Technologies:', technologies);

    const findings = evaluateTechnology(technologies);
    console.log('\nTechnology Findings:', JSON.stringify(findings, null, 2));
    
  } catch (error) {
    console.error('Scan failed:', error);
  }
}

runTest();
