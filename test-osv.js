const { checkVulnerabilities } = require('./packages/scanner-core/dist/osv');
const { evaluateOsvVulnerabilities } = require('./packages/security-rules/dist/osv');

async function runTest() {
  try {
    const techName = 'jQuery';
    const version = '1.12.4';
    console.log(`Scanning OSV for ${techName} ${version}...`);
    
    const vulns = await checkVulnerabilities(techName, version);
    console.log(`Found ${vulns.length} vulnerabilities from OSV.`);
    
    if (vulns.length > 0) {
        // Just print the first one's summary for brevity
        console.log('Sample Vuln ID:', vulns[0].id);
    }

    const findings = evaluateOsvVulnerabilities(techName, version, vulns);
    console.log(`\nGenerated ${findings.length} findings.`);
    if (findings.length > 0) {
        console.log('\nSample Finding:', JSON.stringify(findings[0], null, 2));
    }
    
    // Test cache by running again
    console.log('\nRunning again to test cache (should be fast)...');
    const start = Date.now();
    await checkVulnerabilities(techName, version);
    console.log(`Cache run took ${Date.now() - start}ms`);

    process.exit(0);
  } catch (error) {
    console.error('Scan failed:', error);
    process.exit(1);
  }
}

runTest();
