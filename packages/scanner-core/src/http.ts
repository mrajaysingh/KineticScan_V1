import * as http from 'http';
import * as https from 'https';
import * as setCookieParser from 'set-cookie-parser';
import { parseAndValidateUrl, resolveSafeIp } from './security';

const MAX_REDIRECTS = 5;
const MAX_RESPONSE_SIZE = 2 * 1024 * 1024; // 2MB
const TIMEOUT_MS = 10000; // 10 seconds

export interface HttpResponse {
  url: string;
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  cookies: setCookieParser.Cookie[];
  body: string;
  redirects: string[];
}

export async function safeFetch(url: string, redirectCount = 0, redirects: string[] = []): Promise<HttpResponse> {
  if (redirectCount > MAX_REDIRECTS) {
    throw new Error('Too many redirects');
  }

  const parsedUrl = parseAndValidateUrl(url);
  
  // SSRF Protection: Resolve and validate IP
  const safeIp = await resolveSafeIp(parsedUrl.hostname);
  
  return new Promise((resolve, reject) => {
    const options: http.RequestOptions | https.RequestOptions = {
      hostname: safeIp, // Use resolved safe IP to prevent DNS rebinding
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: 'GET',
      headers: {
        'Host': parsedUrl.hostname, // Important: pass the original hostname
        'User-Agent': 'SKYBER-Security-Scanner/1.0',
      },
      timeout: TIMEOUT_MS,
      rejectUnauthorized: false // We evaluate certs separately, so allow invalid certs for HTTP scanning
    };

    const reqModule = parsedUrl.protocol === 'https:' ? https : http;
    
    const req = reqModule.request(options, (res) => {
      // Handle redirects
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (!redirectUrl.startsWith('http')) {
          redirectUrl = new URL(redirectUrl, url).toString();
        }
        redirects.push(redirectUrl);
        return resolve(safeFetch(redirectUrl, redirectCount + 1, redirects));
      }

      let size = 0;
      const chunks: Buffer[] = [];

      res.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_RESPONSE_SIZE) {
          req.destroy();
          reject(new Error('Response size exceeded limit'));
        } else {
          chunks.push(chunk);
        }
      });

      res.on('end', () => {
        const cookies = setCookieParser.parse(res, { map: false });
        
        resolve({
          url,
          statusCode: res.statusCode || 0,
          headers: res.headers,
          cookies: cookies as setCookieParser.Cookie[],
          body: Buffer.concat(chunks).toString('utf-8'),
          redirects
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timed out'));
    });

    req.end();
  });
}
