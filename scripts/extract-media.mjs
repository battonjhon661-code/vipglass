// Dependency-free reader for the regular-file USTAR archive made by pack-media.py.
// Existing identical files are verified and kept; different files are never overwritten.
import {createHash} from 'node:crypto';
import {lstat, mkdir, open, readFile, realpath} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';

const FORMAT = 'vipglass-ustar-gzip-parts-v1';
const MAX_BYTES = 512 * 1024 * 1024;
const MAX_PART_BYTES = 2 * 1024 * 1024;
const utf8 = new TextDecoder('utf-8', {fatal: true});

function fail(message) { throw new Error(`Media archive: ${message}`); }
function hash(data, algorithm = 'sha256') { return createHash(algorithm).update(data).digest('hex'); }
function checkDigest(value, length, label) {
  if (typeof value !== 'string' || !new RegExp(`^[a-f0-9]{${length}}$`).test(value)) fail(`invalid ${label}`);
}
function checkSize(value, label, maximum = MAX_BYTES) {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) fail(`invalid ${label}`);
}
function checkPath(value) {
  if (typeof value !== 'string' || !value || /[\\:\x00-\x1f\x7f]/.test(value)) fail('invalid relative path');
  const pieces = value.split('/');
  if (pieces.some(piece => !piece || piece === '.' || piece === '..')) fail(`unsafe path: ${value}`);
  return pieces;
}
function verifyFile(data, row) {
  if (data.length !== row.size || hash(data) !== row.sha256) fail(`file checksum mismatch: ${row.path}`);
  const git = createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
  if (git !== row.gitsha1) fail(`Git blob checksum mismatch: ${row.path}`);
}

async function readPart(base, row) {
  let path = base;
  const pieces = checkPath(row.path);
  for (let index = 0; index < pieces.length; index++) {
    path = join(path, pieces[index]);
    const info = await lstat(path);
    if (info.isSymbolicLink()) fail(`symlink in archive part path: ${row.path}`);
    if (index < pieces.length - 1 ? !info.isDirectory() : !info.isFile()) fail(`invalid part path: ${row.path}`);
    if (index === pieces.length - 1 && info.size !== row.size) fail(`part size mismatch: ${row.path}`);
  }
  const data = await readFile(path);
  if (data.length !== row.size || hash(data) !== row.sha256) fail(`part checksum mismatch: ${row.path}`);
  return data;
}

function tarString(header, offset, length) {
  const field = header.subarray(offset, offset + length);
  const end = field.indexOf(0);
  return utf8.decode(end < 0 ? field : field.subarray(0, end));
}
function tarNumber(header, offset, length) {
  const value = tarString(header, offset, length).trim();
  if (!/^[0-7]+$/.test(value)) fail('invalid USTAR octal field');
  const number = Number.parseInt(value, 8);
  checkSize(number, 'USTAR number');
  return number;
}

function readTar(bytes, expected) {
  const entries = [];
  const seen = new Set();
  let offset = 0;
  let ended = false;
  while (offset + 512 <= bytes.length) {
    const header = bytes.subarray(offset, offset + 512);
    if (header.every(value => value === 0)) {
      if (offset + 1024 > bytes.length || !bytes.subarray(offset).every(value => value === 0)) fail('invalid USTAR end blocks');
      ended = true;
      break;
    }
    const checksum = tarNumber(header, 148, 8);
    let actual = 0;
    for (let index = 0; index < 512; index++) actual += index >= 148 && index < 156 ? 32 : header[index];
    if (actual !== checksum) fail('USTAR header checksum mismatch');
    if (header.toString('ascii', 257, 263) !== 'ustar\0' || header.toString('ascii', 263, 265) !== '00') fail('only USTAR is supported');
    if (header[156] !== 0 && header[156] !== 48) fail('only regular files are allowed');
    const name = tarString(header, 0, 100);
    const prefix = tarString(header, 345, 155);
    const path = prefix ? `${prefix}/${name}` : name;
    checkPath(path);
    if (seen.has(path)) fail(`duplicate USTAR path: ${path}`);
    const row = expected.get(path);
    if (!row) fail(`unexpected USTAR file: ${path}`);
    const size = tarNumber(header, 124, 12);
    if (size !== row.size) fail(`USTAR size mismatch: ${path}`);
    const start = offset + 512;
    const next = start + Math.ceil(size / 512) * 512;
    if (next > bytes.length) fail(`truncated USTAR file: ${path}`);
    const data = bytes.subarray(start, start + size);
    verifyFile(data, row);
    entries.push({row, data});
    seen.add(path);
    offset = next;
  }
  if (!ended || seen.size !== expected.size) fail('incomplete USTAR archive');
  return entries;
}

async function parentDirectory(root, pieces) {
  let directory = root;
  for (const piece of pieces) {
    directory = join(directory, piece);
    try { await mkdir(directory); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    const info = await lstat(directory);
    if (info.isSymbolicLink() || !info.isDirectory()) fail(`unsafe output directory: ${directory}`);
  }
  return directory;
}

export async function extractMedia({manifestPath = new URL('./media-manifest.json', import.meta.url), outputDir} = {}) {
  if (typeof outputDir !== 'string' || !outputDir.trim()) fail('outputDir is required');
  const manifestFile = manifestPath instanceof URL ? fileURLToPath(manifestPath) : resolve(manifestPath);
  const manifestBytes = await readFile(manifestFile);
  if (manifestBytes.length > 16 * 1024 * 1024) fail('manifest is too large');
  const manifest = JSON.parse(manifestBytes.toString('utf8'));
  if (manifest.format !== FORMAT || manifest.partSize !== MAX_PART_BYTES) fail('unsupported manifest format');
  if (!Array.isArray(manifest.parts) || !manifest.parts.length || !Array.isArray(manifest.files) || !manifest.files.length || manifest.files.length > 50000) fail('invalid manifest entries');
  checkSize(manifest.archive?.size, 'archive size');
  checkSize(manifest.archive?.tarSize, 'tar size');
  if (!manifest.archive.size || manifest.archive.tarSize < 1024 || manifest.archive.tarSize % 512) fail('invalid archive size');
  checkDigest(manifest.archive.sha256, 64, 'archive SHA-256');
  const partNames = new Set();
  let partBytes = 0;
  for (const part of manifest.parts) {
    checkPath(part.path);
    if (partNames.has(part.path)) fail('duplicate part path');
    partNames.add(part.path);
    checkSize(part.size, 'part size', MAX_PART_BYTES);
    if (!part.size) fail('empty archive part');
    checkDigest(part.sha256, 64, 'part SHA-256');
    partBytes += part.size;
  }
  if (partBytes !== manifest.archive.size) fail('archive parts do not match declared size');
  const expected = new Map();
  let totalBytes = 0;
  for (const file of manifest.files) {
    checkPath(file.path);
    if (expected.has(file.path)) fail('duplicate file path');
    checkSize(file.size, 'file size');
    checkDigest(file.sha256, 64, 'file SHA-256');
    checkDigest(file.gitsha1, 40, 'Git blob SHA-1');
    totalBytes += file.size;
    expected.set(file.path, file);
  }
  checkSize(totalBytes, 'total file size');

  const compressed = Buffer.allocUnsafe(manifest.archive.size);
  let offset = 0;
  for (const part of manifest.parts) {
    const data = await readPart(dirname(manifestFile), part);
    data.copy(compressed, offset);
    offset += data.length;
  }
  if (hash(compressed) !== manifest.archive.sha256) fail('archive SHA-256 mismatch');
  const tar = gunzipSync(compressed, {maxOutputLength: manifest.archive.tarSize});
  if (tar.length !== manifest.archive.tarSize) fail('uncompressed archive size mismatch');
  // Validate every header, path and file checksum before creating output files.
  const entries = readTar(tar, expected);
  const requestedRoot = resolve(outputDir);
  await mkdir(requestedRoot, {recursive: true});
  const rootInfo = await lstat(requestedRoot);
  if (rootInfo.isSymbolicLink() || !rootInfo.isDirectory()) fail('output root must be a real directory');
  const root = await realpath(requestedRoot);
  let written = 0;
  let skipped = 0;
  for (const {row, data} of entries) {
    const pieces = checkPath(row.path);
    const directory = await parentDirectory(root, pieces.slice(0, -1));
    const target = join(directory, pieces.at(-1));
    let handle;
    try { handle = await open(target, 'wx', 0o644); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const info = await lstat(target);
      if (info.isSymbolicLink() || !info.isFile() || info.size !== row.size) fail(`output already contains a different file: ${row.path}`);
      verifyFile(await readFile(target), row);
      skipped++;
      continue;
    }
    try { await handle.writeFile(data); }
    finally { await handle.close(); }
    written++;
  }
  return {files: entries.length, bytes: totalBytes, written, skipped, archiveSha256: manifest.archive.sha256};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 2) {
    console.error('Usage: node extract-media.mjs <media-manifest.json> <output-directory>');
    process.exitCode = 1;
  } else {
    try { console.log(JSON.stringify(await extractMedia({manifestPath: args[0], outputDir: args[1]}))); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
