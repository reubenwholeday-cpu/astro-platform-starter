import { getStore } from '@netlify/blobs';

export const SHAPE_STORE_NAME = 'shapes';

type GetStoreOptions = Exclude<Parameters<typeof getStore>[0], string>;

export function getShapeStore(options: Omit<GetStoreOptions, 'name'> = {}) {
    return getStore({ name: SHAPE_STORE_NAME, ...options });
}

export function jsonResponse(data: unknown, init?: ResponseInit): Response {
    return new Response(JSON.stringify(data), init);
}

export function badRequest(message = 'Bad Request'): Response {
    return new Response(message, { status: 400 });
}
