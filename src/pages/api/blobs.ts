import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';
import { uploadDisabled } from '../../utils';

export const prerender = false;

// Guard against untrusted input from the public upload endpoint.
const MAX_BODY_BYTES = 64 * 1024;
const NAME_PATTERN = /^[a-zA-Z0-9_-]{1,100}$/;

export const POST: APIRoute = async ({ request }) => {
    if (uploadDisabled) return new Response(JSON.stringify({ error: 'Sorry, uploads are disabled' }), { status: 403 });

    let parameters: unknown;
    try {
        const raw = await request.text();
        if (raw.length > MAX_BODY_BYTES) {
            return new Response(JSON.stringify({ error: 'Payload too large' }), { status: 413 });
        }
        parameters = JSON.parse(raw);
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 });
    }

    if (typeof parameters !== 'object' || parameters === null || Array.isArray(parameters)) {
        return new Response(JSON.stringify({ error: 'Expected a shape object' }), { status: 400 });
    }

    const key = (parameters as Record<string, unknown>).name;
    if (typeof key !== 'string' || !NAME_PATTERN.test(key)) {
        return new Response(JSON.stringify({ error: 'Invalid or missing "name"' }), { status: 400 });
    }

    const blobStore = getStore('shapes');
    await blobStore.setJSON(key, parameters);
    return new Response(
        JSON.stringify({
            message: `Stored shape "${key}"`
        })
    );
};

export const GET: APIRoute = async ({ request }) => {
    try {
        const blobStore = getStore({ name: 'shapes', consistency: 'strong' });
        const data = await blobStore.list();
        const keys = data.blobs.map(({ key }) => key);
        return new Response(
            JSON.stringify({
                keys
            })
        );
    } catch (e) {
        console.error(e);
        return new Response(
            JSON.stringify({
                keys: [],
                error: 'Failed listing blobs'
            })
        );
    }
};
