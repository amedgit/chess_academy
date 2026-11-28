import { build, context } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const watch = process.argv.includes('--watch');

const options = {
  entryPoints: [path.join(root, 'js/app.js')],
  outfile: path.join(root, 'js/app.bundle.js'),
  bundle: true,
  format: 'iife',
  target: 'es2020',
  logLevel: 'info',
  banner: { js: '/* Trampas de Apertura — build. Fuente: js/app.js */' },
};

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log('👀 Esperando cambios en js/ …');
} else {
  await build(options);
  console.log('✅ js/app.bundle.js actualizado');
}
