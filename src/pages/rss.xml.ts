import type { APIRoute } from 'astro';
import { listBlogs } from '../lib/blog';
import { site } from '../site';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export const GET: APIRoute = async ({ site: origin }) => {
  const blogs = await listBlogs();
  const base = process.env.SITE_URL || origin?.toString() || 'http://localhost:8080';
  const items = blogs
    .map((blog) => {
      const link = new URL(`/blog/${blog.slug}`, base).toString();
      return `<item>
  <title>${escapeXml(blog.title)}</title>
  <link>${escapeXml(link)}</link>
  <guid>${escapeXml(link)}</guid>
  <pubDate>${blog.date.toUTCString()}</pubDate>
</item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(site.name)}</title>
  <description>${escapeXml(site.description)}</description>
  <link>${escapeXml(base)}</link>
  ${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
