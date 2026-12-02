import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

// Everyone may crawl, including AI search and assistant crawlers
// (OAI-SearchBot, GPTBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
