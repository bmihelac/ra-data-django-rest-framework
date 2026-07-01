import * as esbuild from 'esbuild';
import { execSync } from 'child_process';
import { rmSync } from 'fs';

// Clean dist folder
rmSync('dist', { recursive: true, force: true });

// Build CJS
await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'node10',
  external: ['query-string'],
  sourcemap: true,
});

// Build ESM
await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.mjs',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node10',
  external: ['query-string'],
  sourcemap: true,
});

// Generate type declarations
execSync('npx tsc --declaration --emitDeclarationOnly --outDir dist', {
  stdio: 'inherit',
});
