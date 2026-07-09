import { beforeEach, describe, expect, it, vi } from 'vitest';

const getMock = vi.fn();
const getStoreMock = vi.fn(() => ({ get: getMock }));

vi.mock('@netlify/blobs', () => ({
    getStore: (...args: unknown[]) => getStoreMock(...args)
}));

import { GET } from '../../src/pages/api/blob';

function makeContext(url: string) {
    return { url } as Parameters<typeof GET>[0];
}

describe('GET /api/blob', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns 400 when the key query param is missing', async () => {
        const response = await GET(makeContext('https://example.com/api/blob'));
        expect(response.status).toBe(400);
        expect(await response.text()).toBe('Bad Request');
        expect(getStoreMock).not.toHaveBeenCalled();
    });

    it('fetches the requested key from the "shapes" store and returns it as json', async () => {
        const stored = { name: 'happy-corgi-123', size: 512 };
        getMock.mockResolvedValue(stored);

        const response = await GET(makeContext('https://example.com/api/blob?key=happy-corgi-123'));

        expect(getStoreMock).toHaveBeenCalledWith('shapes');
        expect(getMock).toHaveBeenCalledWith('happy-corgi-123', { type: 'json' });
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ blob: stored });
    });

    it('returns a null blob when the store has no value for the key', async () => {
        getMock.mockResolvedValue(null);
        const response = await GET(makeContext('https://example.com/api/blob?key=missing'));
        expect(await response.json()).toEqual({ blob: null });
    });
});
