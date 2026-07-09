import type { APIRoute } from 'astro';
import { badRequest, getShapeStore, jsonResponse } from '../../utils/api';

export const prerender = false;

export const GET: APIRoute = async (context) => {
    const urlParams = new URL(context.url);
    const key = urlParams.searchParams.get('key');
    if (!key) {
        return badRequest();
    }

    const blobStore = getShapeStore();
    const blob = await blobStore.get(key, { type: 'json' });
    return jsonResponse({ blob });
};
