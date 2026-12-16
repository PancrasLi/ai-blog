import { generateRssXml } from '@/lib/feeds';

export const dynamic = 'force-static';

export function GET() {
  return new Response(generateRssXml('/rss.xml'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
