import * as cheerio from 'cheerio';
import { HttpResponse } from './http';

export interface TechIndicator {
  name: string;
  category: string;
  version?: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

export function extractTechnologies(response: HttpResponse): TechIndicator[] {
  const technologies: TechIndicator[] = [];
  const $ = cheerio.load(response.body);

  // 1. Analyze Server & Headers
  const serverHeader = response.headers['server']?.toString().toLowerCase() || '';
  if (serverHeader.includes('nginx')) {
    technologies.push({ name: 'Nginx', category: 'Web Server', confidence: 'HIGH' });
  } else if (serverHeader.includes('apache')) {
    technologies.push({ name: 'Apache', category: 'Web Server', confidence: 'HIGH' });
  } else if (serverHeader.includes('cloudflare')) {
    technologies.push({ name: 'Cloudflare', category: 'CDN', confidence: 'HIGH' });
  }

  const xPoweredBy = response.headers['x-powered-by']?.toString().toLowerCase() || '';
  if (xPoweredBy.includes('express')) {
    technologies.push({ name: 'Express', category: 'Web Framework', confidence: 'HIGH' });
  } else if (xPoweredBy.includes('next.js')) {
    technologies.push({ name: 'Next.js', category: 'Web Framework', confidence: 'HIGH' });
  } else if (xPoweredBy.includes('php')) {
    technologies.push({ name: 'PHP', category: 'Programming Language', confidence: 'HIGH' });
  }

  // 2. Analyze Meta Tags
  $('meta[name="generator"]').each((_, el) => {
    const generator = $(el).attr('content')?.toLowerCase() || '';
    if (generator.includes('wordpress')) {
      const match = generator.match(/wordpress\s*(v?\d+\.\d+(\.\d+)?)/i);
      technologies.push({
        name: 'WordPress',
        category: 'CMS',
        version: match ? match[1] : undefined,
        confidence: 'HIGH'
      });
    } else if (generator.includes('drupal')) {
      technologies.push({ name: 'Drupal', category: 'CMS', confidence: 'HIGH' });
    } else if (generator.includes('joomla')) {
      technologies.push({ name: 'Joomla', category: 'CMS', confidence: 'HIGH' });
    }
  });

  // 3. Analyze Script URLs
  $('script[src]').each((_, el) => {
    const src = $(el).attr('src')?.toLowerCase() || '';
    
    // React
    if (src.includes('react-dom')) {
      technologies.push({ name: 'React', category: 'JavaScript Framework', confidence: 'HIGH' });
    }
    
    // jQuery
    if (src.includes('jquery')) {
      const match = src.match(/jquery[-.](v?\d+\.\d+\.\d+)/i);
      technologies.push({
        name: 'jQuery',
        category: 'JavaScript Library',
        version: match ? match[1] : undefined,
        confidence: 'HIGH'
      });
    }

    // Bootstrap
    if (src.includes('bootstrap')) {
      const match = src.match(/bootstrap[-.](v?\d+\.\d+\.\d+)/i);
      technologies.push({
        name: 'Bootstrap',
        category: 'UI Framework',
        version: match ? match[1] : undefined,
        confidence: 'HIGH'
      });
    }
    
    // Vue
    if (src.includes('vue')) {
      technologies.push({ name: 'Vue.js', category: 'JavaScript Framework', confidence: 'MEDIUM' });
    }
  });

  // 4. Analyze HTML structure (markers)
  if ($('div#__next').length > 0) {
    technologies.push({ name: 'Next.js', category: 'Web Framework', confidence: 'HIGH' });
  }
  if ($('div#___gatsby').length > 0) {
    technologies.push({ name: 'Gatsby', category: 'Web Framework', confidence: 'HIGH' });
  }
  if ($('div#app[data-v-app]').length > 0 || $('script').text().includes('__VUE')) {
     technologies.push({ name: 'Vue.js', category: 'JavaScript Framework', confidence: 'HIGH' });
  }

  // Deduplicate
  const uniqueTech = new Map<string, TechIndicator>();
  for (const tech of technologies) {
    const existing = uniqueTech.get(tech.name);
    // Keep highest confidence, or one with a version
    if (!existing || (tech.version && !existing.version)) {
      uniqueTech.set(tech.name, tech);
    }
  }

  return Array.from(uniqueTech.values());
}
