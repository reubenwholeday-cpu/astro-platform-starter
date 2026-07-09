import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';
import { uploadDisabled } from '../../utils';

export const prerender = false;

const jsonResponse = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });

export const POST: APIRoute = async ({ request }) => {
    if (uploadDisabled) {
        return jsonResponse({ error: 'Sorry, uploads are disabled' }, 403);
    }

    let parameters: { name?: unknown };
    try {
        parameters = await request.json();
    } catch (e) {
        console.error('Failed parsing request body:', e);
        return jsonResponse({ error: 'Bad Request: invalid JSON body' }, 400);
    }

    const key = parameters?.name;
    if (typeof key !== 'string' || key.length === 0) {
        return jsonResponse({ error: 'Bad Request: expected a non-empty "name" string' }, 400);
    }

    try {
        const blobStore = getStore('shapes');
        await blobStore.setJSON(key, parameters);
        return jsonResponse({ message: `Stored shape "${key}"` });
    } catch (e) {
        console.error(`Failed storing shape "${key}":`, e);
        return jsonResponse({ error: 'Failed storing shape' }, 500);
    }
};

export const GET: APIRoute = async () => {
    try {
        const blobStore = getStore({ name: 'shapes', consistency: 'strong' });
        const data = await blobStore.list();
        const keys = data.blobs.map(({ key }) => key);
        return jsonResponse({ keys });
    } catch (e) {
        console.error('Failed listing blobs:', e);
        return jsonResponse({ keys: [], error: 'Failed listing blobs' }, 500);
    }
};
