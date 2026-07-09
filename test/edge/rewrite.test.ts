import { describe, expect, it } from 'vitest';
import rewrite, { config } from '../../netlify/edge-functions/rewrite.js';

const request = { url: 'https://example.com/edge' };

describe('edge function: rewrite', () => {
    it('redirects Australian visitors to /edge/australia', async () => {
        const response = await rewrite(request, { geo: { country: { code: 'AU' } } });
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe('https://example.com/edge/australia');
    });

    it('redirects non-Australian visitors to /edge/not-australia', async () => {
        const response = await rewrite(request, { geo: { country: { code: 'US' } } });
        expect(response.headers.get('location')).toBe('https://example.com/edge/not-australia');
    });

    it('redirects to /edge/not-australia when geo info is missing', async () => {
        const response = await rewrite(request, {});
        expect(response.headers.get('location')).toBe('https://example.com/edge/not-australia');
    });

    it('is configured to run on the /edge path', () => {
        expect(config).toEqual({ path: '/edge' });
    });
});
