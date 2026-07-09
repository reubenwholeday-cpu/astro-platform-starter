import type { APIRoute } from 'astro';
import { purgeCache } from '@netlify/functions';
import { badRequest, jsonResponse } from '../../utils/api';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    const { tags } = await request.json();

    if (!Array.isArray(tags)) {
        return badRequest(`Bad Request: expected tags attribute with array of strings in the body, got ${typeof tags}`);
    }

    await purgeCache({ tags });
    return jsonResponse({ invalidated: tags });
};
