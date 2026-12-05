import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { posix as path } from 'node:path';

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const packages = JSON.parse(readFileSync(0, 'utf8'));

assert.equal(manifest.name, 'techstack-studio', 'Unexpected package name');
assert.equal(typeof manifest.version, 'string', 'package.json must declare a version');
assert.ok(manifest.version, 'package.json must declare a version');
assert.notEqual(manifest.private, true, 'The CLI package must be publishable');
assert.equal(packages.length, 1, 'Expected npm pack to produce one archive');

const [packed] = packages;
assert.equal(packed.id, `${manifest.name}@${manifest.version}`, 'Packed package identity differs');

const files = new Set(packed.files.map((file) => file.path));
assert.ok(manifest.bin?.[manifest.name], 'package.json must declare the CLI entry point');
for (const target of Object.values(manifest.bin)) {
  assert.ok(files.has(path.normalize(target)), `CLI entry point missing from archive: ${target}`);
}
for (const file of ['package.json', 'README.md', 'data/standaloneSvgParts.json']) {
  assert.ok(files.has(file), `Required package file missing from archive: ${file}`);
}

console.log(`Validated npm archive for ${packed.id}`);
