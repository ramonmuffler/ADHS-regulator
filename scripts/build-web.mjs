import { spawnSync } from 'node:child_process';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const build = spawnSync(process.execPath, ['node_modules/expo/bin/cli', 'export', '--platform', 'web', '--output-dir', 'dist/pwa'], { stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);
const root = 'dist/pwa';
const files = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile()).map((entry) => entry.parentPath.replaceAll('\\', '/').split('dist/pwa').at(-1) + '/' + entry.name)
  .filter((path) => !['/sw.js','/metadata.json','/_headers'].includes(path) && !path.endsWith('.txt')).sort();
const html = (await readFile(root + '/index.html', 'utf8')).replace('<html lang="en">', '<html lang="de-CH">')
  .replace('shrink-to-fit=no', 'shrink-to-fit=no, viewport-fit=cover')
  .replace('</head>', '<meta name="theme-color" content="#344F39"><meta name="description" content="Ein ruhiger Ort für Aufgaben, Routinen und Gedanken."><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="stylesheet" href="/garden.css"></head>');
await writeFile(root + '/index.html', html);
const digest = createHash('sha256');
for (const file of files) digest.update(await readFile(root + file));
const worker = await readFile(root + '/sw.js', 'utf8');
await writeFile(root + '/sw.js', worker.replace('__PRECACHE__', JSON.stringify(files)).replace('__VERSION__', digest.digest('hex').slice(0, 14)));
