import { afterEach, describe, expect, it, vi } from 'vitest';

// `uploadDisabled` is a module-level constant derived from an env var at import
// time, so each case re-imports the module with a freshly stubbed env value.
async function loadUploadDisabled(value?: string) {
    vi.resetModules();
    if (value === undefined) {
        vi.stubEnv('PUBLIC_DISABLE_UPLOADS', '');
    } else {
        vi.stubEnv('PUBLIC_DISABLE_UPLOADS', value);
    }
    const mod = await import('../src/utils');
    return mod.uploadDisabled;
}

describe('uploadDisabled', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.resetModules();
    });

    it('is true when PUBLIC_DISABLE_UPLOADS is "true"', async () => {
        expect(await loadUploadDisabled('true')).toBe(true);
    });

    it('is true regardless of casing', async () => {
        expect(await loadUploadDisabled('TRUE')).toBe(true);
        expect(await loadUploadDisabled('True')).toBe(true);
    });

    it('is false when PUBLIC_DISABLE_UPLOADS is "false"', async () => {
        expect(await loadUploadDisabled('false')).toBe(false);
    });

    it('is false when PUBLIC_DISABLE_UPLOADS is unset/empty', async () => {
        expect(await loadUploadDisabled('')).toBe(false);
    });

    it('is false for arbitrary non-"true" values', async () => {
        expect(await loadUploadDisabled('yes')).toBe(false);
    });
});
