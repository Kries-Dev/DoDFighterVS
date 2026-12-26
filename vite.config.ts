import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Players can only meet when they run the same rules: the code of a commit stands for them.
const build = (() => { try { return execSync('git log -1 --format=%h -- src/sim src/net').toString().trim(); } catch { return 'dev'; } })();
// Everything in one HTML file: it can be hosted anywhere, or opened from a link.
export default defineConfig({ base: './', define: { __BUILD__: JSON.stringify(build) }, plugins: [viteSingleFile()], assetsInclude: ['**/*.glb'], build: { target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5 }, test: { include: ['test/**/*.test.ts'], testTimeout: 60000 } } as never);
