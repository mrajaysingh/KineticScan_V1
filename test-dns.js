const { scanDns, scanDmarc } = require('./packages/scanner-core/dist/dns');
const { evaluateDns } = require('./packages/security-rules/dist/dns');

async function runTest() {
  try {
    const domain = 'example.com';
    console.log(`Scanning DNS for ${domain}...`);
    
    const records = await scanDns(domain);
    console.log(`Found ${records.a.length} A records, ${records.aaaa.length} AAAA records.`);
    console.log(`Found ${records.mx.length} MX records.`);
    console.log(`Found ${records.txt.length} TXT records.`);
    console.log(`Found ${records.caa.length} CAA records.`);

    const dmarcRecords = await scanDmarc(domain);
    console.log(`Found ${dmarcRecords.length} DMARC records.`);

    const findings = evaluateDns(records, dmarcRecords);
    
    console.log('\nDNS Findings:', JSON.stringify(findings, null, 2));
    
  } catch (error) {
    console.error('Scan failed:', error);
  }
}

runTest();
