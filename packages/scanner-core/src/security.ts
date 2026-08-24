import * as dns from 'dns/promises';
import * as ipaddr from 'ipaddr.js';

/**
 * Validates and normalizes a URL. Only permits http: and https: schemes.
 */
export function parseAndValidateUrl(inputUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(inputUrl);
  } catch (e) {
    throw new Error('Invalid URL format');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Protocol not supported. Only http and https are allowed.');
  }

  return parsed;
}

/**
 * Checks if the given IP address is in a reserved or private range.
 */
export function isSafeIp(ip: string): boolean {
  try {
    const addr = ipaddr.parse(ip);
    
    // Check ranges that are considered unsafe (SSRF vectors)
    const range = addr.range();
    const unsafeRanges = [
      'unspecified',
      'broadcast',
      'multicast',
      'linkLocal',
      'loopback',
      'private',
      'reserved'
    ];

    if (unsafeRanges.includes(range)) {
      return false;
    }

    // Explicit check for IPv4-mapped IPv6 address pointing to private IPv4
    if (addr.kind() === 'ipv6') {
      const ipv6 = addr as ipaddr.IPv6;
      if (ipv6.isIPv4MappedAddress()) {
        const ipv4 = ipv6.toIPv4Address();
        if (unsafeRanges.includes(ipv4.range())) {
          return false;
        }
      }
    }

    // Extra check for specific AWS metadata IP just in case
    if (ip === '169.254.169.254') {
      return false;
    }

    return true;
  } catch (e) {
    // If we can't parse it, it's not a valid IP, so we consider it unsafe
    return false;
  }
}

/**
 * Resolves a hostname to a safe IP address to prevent SSRF and DNS rebinding.
 * Prefer IPv4 (A records) for simplicity, but fallback to AAAA if needed.
 */
export async function resolveSafeIp(hostname: string): Promise<string> {
  let addresses: string[] = [];
  
  try {
    const records = await dns.resolve(hostname);
    addresses = records;
  } catch (e) {
    throw new Error(`Failed to resolve hostname: ${hostname}`);
  }

  if (addresses.length === 0) {
    throw new Error(`No IP addresses found for hostname: ${hostname}`);
  }

  // Find the first safe IP
  for (const ip of addresses) {
    if (isSafeIp(ip)) {
      return ip;
    }
  }

  throw new Error(`No safe public IP addresses found for hostname: ${hostname}. The address may be internal or reserved.`);
}
