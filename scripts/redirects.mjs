// After `vite build`: moves the redirects the build prerendered (build/redirects.json, from
// src/routes/redirects.json/+server.js) into firebase.json's hosting.redirects as 301s, and
// formats the file as the repo's Prettier check expects.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const list = JSON.parse(readFileSync('build/redirects.json', 'utf8'));
const config = JSON.parse(readFileSync('firebase.json', 'utf8'));
config.hosting.redirects = list.map(({ from, to }) => ({
	source: from,
	destination: to,
	type: 301
}));
writeFileSync('firebase.json', JSON.stringify(config, null, '\t') + '\n');
rmSync('build/redirects.json');
execFileSync('node_modules/.bin/prettier', ['--write', '--log-level', 'warn', 'firebase.json']);
console.log(`firebase.json: ${list.length} redirects`);
