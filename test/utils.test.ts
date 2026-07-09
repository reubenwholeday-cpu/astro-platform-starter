import { afterEach, describe, expect, it, vi } from 'vitest';
import { cacheHeaders, generateBlob, randomInt, uniqueName } from '../src/utils';

describe('randomInt', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('returns min when Math.random is 0', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        expect(randomInt(5, 10)).toBe(5);
    });

    it('returns max when Math.random approaches 1', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.999999);
        expect(randomInt(5, 10)).toBe(10);
    });

    it('handles a single-value range', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        expect(randomInt(7, 7)).toBe(7);
    });

    it('always returns an integer within [min, max] across many draws', () => {
        for (let i = 0; i < 1000; i++) {
            const value = randomInt(1, 6);
            expect(Number.isInteger(value)).toBe(true);
            expect(value).toBeGreaterThanOrEqual(1);
            expect(value).toBeLessThanOrEqual(6);
        }
    });
});

describe('uniqueName', () => {
    it('produces a name of the form adjective-animal-NNN', () => {
        const name = uniqueName();
        expect(name).toMatch(/^[a-z]+-[a-z]+-\d{3}$/);
    });

    it('appends a numeric suffix in the 100-999 range', () => {
        const suffix = Number(uniqueName().split('-').at(-1));
        expect(suffix).toBeGreaterThanOrEqual(100);
        expect(suffix).toBeLessThanOrEqual(999);
    });

    it('generates varied names (very unlikely to collide across many calls)', () => {
        const names = new Set(Array.from({ length: 50 }, () => uniqueName()));
        expect(names.size).toBeGreaterThan(1);
    });
});

describe('generateBlob', () => {
    it('returns svgPath and parameters with all expected fields', () => {
        const { parameters, svgPath } = generateBlob();
        expect(typeof svgPath).toBe('string');
        expect(svgPath.length).toBeGreaterThan(0);
        expect(parameters).toMatchObject({
            size: 512,
            name: expect.any(String),
            colors: expect.any(Array)
        });
        expect(parameters.colors).toHaveLength(2);
    });

    it('resolves a numeric seed even when seed input is null', () => {
        const { parameters } = generateBlob();
        expect(typeof parameters.seed).toBe('number');
    });

    it('honors overridden parameters', () => {
        const { parameters } = generateBlob({ size: 128, name: 'my-shape', edges: 6, growth: 4 });
        expect(parameters.size).toBe(128);
        expect(parameters.name).toBe('my-shape');
        expect(parameters.edges).toBe(6);
        expect(parameters.growth).toBe(4);
    });

    it('is deterministic for a fixed seed', () => {
        const first = generateBlob({ seed: 42, edges: 8, growth: 5 });
        const second = generateBlob({ seed: 42, edges: 8, growth: 5 });
        expect(first.svgPath).toBe(second.svgPath);
        expect(first.parameters.seed).toBe(second.parameters.seed);
    });
});

describe('cacheHeaders', () => {
    it('sets browser revalidation and CDN max-age from the default 365 days', () => {
        const headers = cacheHeaders();
        expect(headers['Cache-Control']).toBe('public, max-age=0, must-revalidate');
        expect(headers['Netlify-CDN-Cache-Control']).toBe(`public, max-age=${365 * 86_400}, must-revalidate`);
    });

    it('computes CDN max-age from a custom maxAgeDays', () => {
        const headers = cacheHeaders(2);
        expect(headers['Netlify-CDN-Cache-Control']).toBe(`public, max-age=${2 * 86_400}, must-revalidate`);
    });

    it('adds a comma-joined Cache-Tag header when tags are provided', () => {
        const headers = cacheHeaders(1, ['a', 'b', 'c']);
        expect(headers['Cache-Tag']).toBe('a,b,c');
    });

    it('omits the Cache-Tag header when no tags are provided', () => {
        expect(cacheHeaders(1)).not.toHaveProperty('Cache-Tag');
    });

    it('omits the Cache-Tag header when an empty tag array is provided', () => {
        expect(cacheHeaders(1, [])).not.toHaveProperty('Cache-Tag');
    });
});
