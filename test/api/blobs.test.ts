import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const setJSONMock = vi.fn();
const listMock = vi.fn();
const getStoreMock = vi.fn(() => ({ setJSON: setJSONMock, list: listMock }));

vi.mock('@netlify/blobs', () => ({
    getStore: (...args: unknown[]) => getStoreMock(...args)
}));

// blobs.ts reads `uploadDisabled` (derived from an env var) at import time, so
// load the route module fresh with the desired env for each scenario.
async function loadRoute(disableUploads = 'false') {
    vi.resetModules();
    vi.stubEnv('PUBLIC_DISABLE_UPLOADS', disableUploads);
    return import('../../src/pages/api/blobs');
}

function jsonRequest(body: unknown) {
    return { json: async () => body } as unknown as Request;
}

describe('POST /api/blobs', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.resetModules();
    });

    it('stores the posted shape under its name and confirms the key', async () => {
        const { POST } = await loadRoute('false');
        const params = { name: 'brave-otter-777', size: 512 };

        const response = await POST({ request: jsonRequest(params) } as Parameters<typeof POST>[0]);

        expect(getStoreMock).toHaveBeenCalledWith('shapes');
        expect(setJSONMock).toHaveBeenCalledWith('brave-otter-777', params);
        expect(await response.json()).toEqual({ message: 'Stored shape "brave-otter-777"' });
    });

    it('throws and does not write when uploads are disabled', async () => {
        const { POST } = await loadRoute('true');
        await expect(POST({ request: jsonRequest({ name: 'x' }) } as Parameters<typeof POST>[0])).rejects.toThrow('uploads are disabled');
        expect(setJSONMock).not.toHaveBeenCalled();
    });
});

describe('GET /api/blobs', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.resetModules();
    });

    it('lists blob keys from a strongly consistent "shapes" store', async () => {
        const { GET } = await loadRoute('false');
        listMock.mockResolvedValue({ blobs: [{ key: 'a' }, { key: 'b' }] });

        const response = await GET({} as Parameters<typeof GET>[0]);

        expect(getStoreMock).toHaveBeenCalledWith({ name: 'shapes', consistency: 'strong' });
        expect(await response.json()).toEqual({ keys: ['a', 'b'] });
    });

    it('returns an empty list and error message when listing fails', async () => {
        const { GET } = await loadRoute('false');
        listMock.mockRejectedValue(new Error('boom'));
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        const response = await GET({} as Parameters<typeof GET>[0]);

        expect(await response.json()).toEqual({ keys: [], error: 'Failed listing blobs' });
        expect(consoleSpy).toHaveBeenCalled();
    });
});
