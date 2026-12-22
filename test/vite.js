import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';

/** Loads the site's pages for a test. It has its own cache, since sharing one breaks a dev server that is running. */
export async function openVite() {
  const cacheDir = await mkdtemp(join(tmpdir(), 'vite-'));
  const vite = await createServer({ cacheDir, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  return {
    load: async (path) => (await vite.ssrLoadModule(path)).default,
    async close() {
      await vite.close();
      await rm(cacheDir, { recursive: true, force: true });
    },
  };
}
