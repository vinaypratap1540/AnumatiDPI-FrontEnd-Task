import * as esbuild from 'esbuild';
import { cp, rm } from 'node:fs/promises';

const serve = process.argv.includes('--serve');

await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });

const options = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outdir: 'dist',
  jsx: 'automatic',
  minify: !serve,
  sourcemap: serve,
  define: { 'process.env.NODE_ENV': serve ? '"development"' : '"production"' },
};

if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dist', port: 5173 });
  console.log(`Running at http://localhost:${port}`);
} else {
  await esbuild.build(options);
  console.log('Built to dist/');
}
