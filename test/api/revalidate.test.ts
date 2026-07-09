import { beforeEach, describe, expect, it, vi } from 'vitest';

const purgeCacheMock = vi.fn();

vi.mock('@netlify/functions', () => ({
    purgeCache: (...args: unknown[]) => purgeCacheMock(...args)
}));

import { POST } from '../../src/pages/api/revalidate';

function jsonRequest(body: unknown) {
    return { json: async () => body } as unknown as Request;
}

describe('POST /api/revalidate', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('purges the cache for the provided tags and echoes them back', async () => {
        const tags = ['shape-1', 'shape-2'];
        const response = await POST({ request: jsonRequest({ tags }) } as Parameters<typeof POST>[0]);

        expect(purgeCacheMock).toHaveBeenCalledWith({ tags });
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ invalidated: tags });
    });

    it('accepts an empty tags array', async () => {
        const response = await POST({ request: jsonRequest({ tags: [] }) } as Parameters<typeof POST>[0]);
        expect(purgeCacheMock).toHaveBeenCalledWith({ tags: [] });
        expect(await response.json()).toEqual({ invalidated: [] });
    });

    it('returns 400 without purging when tags is not an array', async () => {
        const response = await POST({ request: jsonRequest({ tags: 'nope' }) } as Parameters<typeof POST>[0]);
        expect(response.status).toBe(400);
        expect(await response.text()).toContain('expected tags attribute');
        expect(purgeCacheMock).not.toHaveBeenCalled();
    });

    it('returns 400 when tags is missing entirely', async () => {
        const response = await POST({ request: jsonRequest({}) } as Parameters<typeof POST>[0]);
        expect(response.status).toBe(400);
        expect(purgeCacheMock).not.toHaveBeenCalled();
    });
});
