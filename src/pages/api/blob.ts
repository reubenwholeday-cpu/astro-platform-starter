import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';

export const prerender = false;

const jsonResponse = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });

export const GET: APIRoute = async (context) => {
    const urlParams = new URL(context.url);
    const key = urlParams.searchParams.get('key');
    if (!key) {
        return jsonResponse({ error: 'Bad Request: missing "key" query parameter' }, 400);
    }

    try {
        const blobStore = getStore('shapes');
        const blob = await blobStore.get(key, { type: 'json' });
        return jsonResponse({ blob });
    } catch (e) {
        console.error(`Failed getting blob "${key}":`, e);
        return jsonResponse({ error: 'Failed getting blob' }, 500);
    }
};
