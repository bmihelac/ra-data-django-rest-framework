import * as esbuild from 'esbuild';
import { execSync } from 'child_process';
import { rmSync, writeFileSync } from 'fs';

// Clean dist folder
rmSync('dist', { recursive: true, force: true });

// Packages that should not be bundled (peer deps, external deps)
const external = [
  'query-string',
  'ra-core',
  'react',
  'react-dom',
];

// Build CJS bundle (as index.cjs)
await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.cjs',
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'node22',
  external,
  sourcemap: true,
});

// Build ESM
await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.mjs',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  external,
  sourcemap: true,
});

// Write CJS entry wrapper so both `require(pkg)` and `require(pkg).default` work
writeFileSync(
  'dist/index.js',
  [
    "'use strict';",
    "var m = require('./index.cjs');",
    // Make the default function directly accessible via require(pkg)
    "var fn = m.default;",
    "module.exports = fn;",
    // Re-export all named exports
    "module.exports.default = fn;",
    // Copy named exports from the CJS bundle
    "var names = Object.keys(m);",
    "for (var i = 0; i < names.length; i++) {",
    "  var k = names[i];",
    "  if (k !== 'default') {",
    "    Object.defineProperty(module.exports, k, {",
    "      enumerable: true,",
    "      get: (function(key) { return function() { return m[key]; }; })(k),",
    "    });",
    "  }",
    "}",
    "",
  ].join('\n'),
  'utf-8'
);

// Generate type declarations
execSync('npx tsc --declaration --emitDeclarationOnly --outDir dist', {
  stdio: 'inherit',
});
