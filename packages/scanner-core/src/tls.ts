import * as tls from 'tls';
import { parseAndValidateUrl, resolveSafeIp } from './security';

export interface TlsScanResult {
  valid: boolean;
  authorized: boolean;
  protocol: string;
  cipher: tls.CipherNameAndProtocol;
  certificate: tls.PeerCertificate;
  error?: string;
}

export async function scanTls(url: string, timeoutMs = 10000): Promise<TlsScanResult> {
  const parsedUrl = parseAndValidateUrl(url);
  
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('TLS scanning requires an HTTPS URL');
  }

  const hostname = parsedUrl.hostname;
  const port = Number(parsedUrl.port) || 443;
  
  // SSRF Protection: Resolve and validate IP
  const safeIp = await resolveSafeIp(hostname);

  return new Promise((resolve, reject) => {
    const options: tls.ConnectionOptions = {
      host: safeIp,
      port,
      servername: hostname, // Important for SNI
      rejectUnauthorized: false // We want to inspect invalid certs too
    };

    const socket = tls.connect(options, () => {
      const authorized = socket.authorized;
      const certificate = socket.getPeerCertificate(true); // get detailed cert chain
      const protocol = socket.getProtocol() || 'Unknown';
      const cipher = socket.getCipher();

      socket.end();

      resolve({
        valid: authorized,
        authorized,
        protocol,
        cipher,
        certificate
      });
    });

    socket.setTimeout(timeoutMs);

    socket.on('timeout', () => {
      socket.destroy();
      reject(new Error('TLS connection timed out'));
    });

    socket.on('error', (err) => {
      reject(err);
    });
  });
}
