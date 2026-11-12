import type { APIRoute } from 'astro';
import { getPost } from '../../../lib/posts';

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;
  if (!slug) {
    return new Response('Not found', { status: 404 });
  }

  const post = await getPost(slug);
  if (!post?.fullPage) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(post.html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
};
