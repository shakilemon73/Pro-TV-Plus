#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const TARGET_FILES = [
  path.join(ROOT, 'public', 'app.js'),
  path.join(ROOT, 'src', 'data.ts'),
];
const DEFAULT_BATCH_JSON = path.join(ROOT, 'channels-batch.json');

const ID_ALIASES = {
  'willow-cricket-in': ['willow-cricket-hd'],
  'willow-cricket-hd': ['willow-cricket-in'],
  'willow-xtra': ['willow-sports'],
  'willow-sports': ['willow-xtra'],
  'star-sports-1-in': ['star-sports-1-hd'],
  'star-sports-1-hd': ['star-sports-1-in'],
};

function normalizeName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/^(in|uk|us|pk|bd)\s*[:|]\s*/i, '')
    .replace(/\b(hd|fhd|uhd|4k|live|tv|channel|network)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function escapeSingleQuoted(val) {
  return String(val).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function parseChannelsFromFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, 'utf8');
  const results = [];
  const blockRe = /\{[^{}]*?\bid:\s*'([^']+)'[^{}]*?\bstreamUrl:\s*'([^']*)'[^{}]*?\}/gs;
  let match;
  while ((match = blockRe.exec(text)) !== null) {
    const block = match[0];
    const id = match[1];
    const streamUrl = match[2];
    const nameMatch = block.match(/\bname:\s*'([^']+)'/);
    const uaMatch = block.match(/\buserAgent:\s*'([^']*)'/);
    results.push({
      id,
      name: nameMatch ? nameMatch[1] : id,
      streamUrl,
      userAgent: uaMatch ? uaMatch[1] : undefined,
      file: path.relative(ROOT, filePath),
    });
  }
  return results;
}

function parseM3U(content) {
  const lines = content.split(/\r?\n/);
  const entries = [];
  let pending = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF')) {
      const tvgId = (line.match(/tvg-id="([^"]*)"/i) || [])[1] || '';
      const tvgName = (line.match(/tvg-name="([^"]*)"/i) || [])[1] || '';
      const commaIdx = line.lastIndexOf(',');
      const title = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
      pending = {
        id: tvgId.trim() || undefined,
        name: (tvgName || title).trim() || undefined,
      };
    } else if (line.startsWith('#EXTVLCOPT:')) {
      if (!pending) pending = {};
      const opt = line.slice('#EXTVLCOPT:'.length);
      if (opt.toLowerCase().startsWith('http-user-agent=')) {
        pending.userAgent = opt.slice('http-user-agent='.length).trim();
      } else if (opt.toLowerCase().startsWith('http-referrer=')) {
        pending.referrer = opt.slice('http-referrer='.length).trim();
      }
    } else if (!line.startsWith('#')) {
      if (pending) {
        entries.push({ ...pending, streamUrl: line });
        pending = null;
      }
    }
  }
  return entries;
}

function loadUpdatesFromJson(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.channels)
      ? raw.channels
      : Object.entries(raw || {}).map(([id, val]) =>
          typeof val === 'string' ? { id, streamUrl: val } : { id, ...val }
        );
  return list.filter((item) => item && item.streamUrl && (item.id || item.name));
}

function updatePropertyInBlock(block, key, newValue) {
  const escaped = escapeSingleQuoted(newValue);
  const propRe = new RegExp(`(\\b${key}:\\s*)'([^']*)'`);
  if (propRe.test(block)) {
    return block.replace(propRe, `$1'${escaped}'`);
  }
  return block.replace(/(\bstreamUrl:\s*'[^']*')/, `$1,\n    ${key}: '${escaped}'`);
}

function applyBatchToFile(filePath, updates) {
  if (!fs.existsSync(filePath)) return { file: filePath, updated: [] };
  const original = fs.readFileSync(filePath, 'utf8');
  const updatedIds = [];

  const exactIds = new Set(updates.map((u) => u.id).filter(Boolean));
  const blockRe = /\{[^{}]*?\bid:\s*'([^']+)'[^{}]*?\bstreamUrl:\s*'([^']*)'[^{}]*?\}/gs;
  const nextContent = original.replace(blockRe, (block, id) => {
    const nameMatch = block.match(/\bname:\s*'([^']+)'/);
    const blockNameNorm = normalizeName(nameMatch ? nameMatch[1] : '');

    const candidate =
      updates.find((u) => u.id === id) ||
      (!exactIds.has(id) &&
        updates.find((u) => u.id && ID_ALIASES[u.id]?.includes(id))) ||
      (!exactIds.has(id) &&
        updates.find((u) => u.name && blockNameNorm && normalizeName(u.name) === blockNameNorm));

    if (!candidate) return block;

    let nextBlock = updatePropertyInBlock(block, 'streamUrl', candidate.streamUrl);
    if (candidate.userAgent !== undefined) {
      nextBlock = updatePropertyInBlock(nextBlock, 'userAgent', candidate.userAgent);
    }
    if (nextBlock !== block) {
      updatedIds.push({ id, streamUrl: candidate.streamUrl });
    }
    return nextBlock;
  });

  if (nextContent !== original) {
    fs.writeFileSync(filePath, nextContent, 'utf8');
  }
  return { file: path.relative(ROOT, filePath), updated: updatedIds };
}

function exportBatchTemplate(outPath) {
  const seen = new Map();
  for (const file of TARGET_FILES) {
    for (const ch of parseChannelsFromFile(file)) {
      if (!seen.has(ch.id)) {
        seen.set(ch.id, {
          id: ch.id,
          name: ch.name,
          streamUrl: ch.streamUrl,
        });
      }
    }
  }
  const payload = {
    instructions: 'Edit streamUrl values below and run: npm run update-channels',
    channels: [...seen.values()],
  };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Exported ${seen.size} channels to ${path.relative(ROOT, outPath)}`);
}

async function checkAllStreams() {
  const seen = new Map();
  for (const file of TARGET_FILES) {
    for (const ch of parseChannelsFromFile(file)) {
      if (!seen.has(ch.id)) seen.set(ch.id, ch);
    }
  }
  const rows = [...seen.values()];
  await Promise.all(
    rows.map(async (ch) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch(ch.streamUrl, {
          headers: { 'User-Agent': ch.userAgent || 'VLC/3.0.20 LibVLC/3.0.20' },
          signal: ctrl.signal,
        });
        await res.body?.cancel().catch(() => {});
        clearTimeout(timer);
        ch.status = res.status;
      } catch (err) {
        clearTimeout(timer);
        ch.status = err instanceof Error ? `ERR:${err.message}` : 'ERR';
      }
    })
  );
  for (const ch of rows) {
    const badge = ch.status === 200 ? 'OK  ' : 'FAIL';
    console.log(`${badge} [${String(ch.status).padEnd(4)}] ${ch.id.padEnd(24)} ${ch.streamUrl}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--export')) {
    exportBatchTemplate(DEFAULT_BATCH_JSON);
    return;
  }
  if (args.includes('--check')) {
    await checkAllStreams();
    return;
  }

  const m3uIdx = args.indexOf('--m3u');
  const jsonIdx = args.indexOf('--json');

  let updates = [];
  if (m3uIdx >= 0 && args[m3uIdx + 1]) {
    updates = parseM3U(fs.readFileSync(path.resolve(ROOT, args[m3uIdx + 1]), 'utf8'));
  } else {
    const jsonPath = jsonIdx >= 0 && args[jsonIdx + 1]
      ? path.resolve(ROOT, args[jsonIdx + 1])
      : DEFAULT_BATCH_JSON;
    if (!fs.existsSync(jsonPath)) {
      console.error(`Batch file not found: ${jsonPath}. Run with --export first.`);
      process.exit(1);
    }
    updates = loadUpdatesFromJson(jsonPath);
  }

  let totalUpdates = 0;
  for (const filePath of TARGET_FILES) {
    const res = applyBatchToFile(filePath, updates);
    totalUpdates += res.updated.length;
    console.log(`${res.file}: ${res.updated.length} channel(s) updated`);
    for (const u of res.updated) {
      console.log(`  - ${u.id} -> ${u.streamUrl}`);
    }
  }
  if (totalUpdates === 0) {
    console.log('All matching channels are already up to date.');
  }
}

main();
