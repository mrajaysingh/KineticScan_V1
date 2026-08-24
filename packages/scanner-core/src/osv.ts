import Redis from 'ioredis';
import * as https from 'https';

// We map common CMS/Libraries to OSV ecosystem/package names where possible.
// This is a simplified mapping for demonstration.
const PACKAGE_MAPPINGS: Record<string, { ecosystem: string, name: string }> = {
  'WordPress': { ecosystem: 'Packagist', name: 'wordpress/wordpress' },
  'jQuery': { ecosystem: 'npm', name: 'jquery' },
  'React': { ecosystem: 'npm', name: 'react' },
  'Vue.js': { ecosystem: 'npm', name: 'vue' },
  'Bootstrap': { ecosystem: 'npm', name: 'bootstrap' },
  'Express': { ecosystem: 'npm', name: 'express' },
  'Next.js': { ecosystem: 'npm', name: 'next' },
};

export interface OsvVulnerability {
  id: string;
  summary?: string;
  details?: string;
  aliases?: string[];
  database_specific?: {
    severity?: string;
  };
}

let redisClient: Redis | null = null;

function getRedisClient(): Redis | null {
  if (!redisClient && process.env.REDIS_URL) {
      try {
          redisClient = new Redis(process.env.REDIS_URL);
          redisClient.on('error', (err) => {
              console.error('Redis connection error in OSV module:', err);
          });
      } catch (err) {
          console.error('Failed to initialize Redis:', err);
      }
  }
  return redisClient;
}

async function fetchOsvQuery(ecosystem: string, name: string, version: string): Promise<OsvVulnerability[]> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      version,
      package: {
        name,
        ecosystem
      }
    });

    const options = {
      hostname: 'api.osv.dev',
      port: 443,
      path: '/v1/query',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const parsed = JSON.parse(data);
            resolve(parsed.vulns || []);
          } catch (e) {
            reject(new Error('Failed to parse OSV response'));
          }
        } else {
          resolve([]); // Treat API errors as no vulns found to prevent crashing the scan
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

export async function checkVulnerabilities(techName: string, version: string): Promise<OsvVulnerability[]> {
  const mapping = PACKAGE_MAPPINGS[techName];
  if (!mapping) {
    return []; // We don't have an OSV mapping for this tech
  }

  const cacheKey = `osv:${mapping.ecosystem}:${mapping.name}:${version}`;
  const redis = getRedisClient();

  // Try Cache
  if (redis) {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      // Ignore cache read errors
    }
  }

  // Fetch from OSV
  try {
    const vulns = await fetchOsvQuery(mapping.ecosystem, mapping.name, version);
    
    // Write to Cache (Cache for 24 hours)
    if (redis) {
      await redis.set(cacheKey, JSON.stringify(vulns), 'EX', 86400).catch(() => {});
    }
    
    return vulns;
  } catch (error) {
    console.error(`OSV Query failed for ${techName} ${version}:`, error);
    return [];
  }
}
