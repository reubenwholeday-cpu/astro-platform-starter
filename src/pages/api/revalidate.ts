import type { APIRoute } from 'astro';
import { purgeCache } from '@netlify/functions';

export const prerender = false;

const jsonResponse = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });

export const POST: APIRoute = async ({ request }) => {
    let tags: unknown;
    try {
        ({ tags } = await request.json());
    } catch (e) {
        console.error('Failed parsing request body:', e);
        return jsonResponse({ error: 'Bad Request: invalid JSON body' }, 400);
    }

    if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === 'string')) {
        return jsonResponse({ error: 'Bad Request: expected tags attribute with array of strings in the body' }, 400);
    }

    try {
        await purgeCache({ tags });
        return jsonResponse({ invalidated: tags });
    } catch (e) {
        console.error('Failed purging cache:', e);
        return jsonResponse({ error: 'Failed purging cache' }, 500);
    }
};
