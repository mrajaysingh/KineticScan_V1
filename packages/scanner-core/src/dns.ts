import * as dnsPromises from 'dns/promises';
import * as dns from 'dns';

export interface DnsRecords {
  a: string[];
  aaaa: string[];
  mx: dns.MxRecord[];
  txt: string[][];
  caa: dns.CaaRecord[];
}

export async function scanDns(domain: string): Promise<DnsRecords> {
  const records: DnsRecords = {
    a: [],
    aaaa: [],
    mx: [],
    txt: [],
    caa: []
  };

  try {
    records.a = await dnsPromises.resolve4(domain).catch(() => []);
    records.aaaa = await dnsPromises.resolve6(domain).catch(() => []);
    records.mx = await dnsPromises.resolveMx(domain).catch(() => []);
    records.txt = await dnsPromises.resolveTxt(domain).catch(() => []);
    records.caa = await dnsPromises.resolveCaa(domain).catch(() => []);
  } catch (error) {
    // Top level catch just in case, individual methods catch their own errors
    console.error(`DNS scan error for ${domain}:`, error);
  }

  return records;
}

export async function scanDmarc(domain: string): Promise<string[][]> {
  // DMARC is stored at _dmarc.domain.com
  return await dnsPromises.resolveTxt(`_dmarc.${domain}`).catch(() => []);
}
