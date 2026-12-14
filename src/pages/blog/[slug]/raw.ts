import type { APIRoute } from 'astro';
import { getBlog } from '../../../lib/blog';

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;
  if (!slug) {
    return new Response('Not found', { status: 404 });
  }

  const blog = await getBlog(slug);
  if (!blog?.fullPage) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(blog.html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
};
