import { defineConfig } from 'vite';
import game from '../vite.config';
// One file for the server, with the same rules (and the same build name) as the page it goes with.
export default defineConfig({ root: import.meta.dirname, define: (game as { define: Record<string, string> }).define, ssr: { noExternal: true }, build: { ssr: 'referee/main.ts', outDir: '../dist/server', emptyOutDir: true, target: 'node22', minify: false, rollupOptions: { output: { entryFileNames: 'referee.mjs' } } } });
