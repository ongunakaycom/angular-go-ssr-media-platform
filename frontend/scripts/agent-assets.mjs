#!/usr/bin/env node
/**
 * Agent discovery asset gate.
 *
 *   node scripts/agent-assets.mjs sync   -> copy backend contract to public/.well-known/
 *   node scripts/agent-assets.mjs check  -> validate + fail on drift (CI gate)
 *
 * Zero network access. Uses the `yaml` devDependency installed in frontend/.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(here, '..');
const repoRoot = resolve(frontendDir, '..');

const SOURCE_OPENAPI = resolve(repoRoot, 'backend/api/openapi.yaml');
const PUBLIC_DIR = resolve(frontendDir, 'public');
const WELL_KNOWN_DIR = resolve(PUBLIC_DIR, '.well-known');
const MIRROR_OPENAPI = resolve(WELL_KNOWN_DIR, 'openapi.yaml');
const AGENT_CARD = resolve(WELL_KNOWN_DIR, 'agent-card.json');
const SECURITY_TXT = resolve(WELL_KNOWN_DIR, 'security.txt');
const LLMS_TXT = resolve(PUBLIC_DIR, 'llms.txt');
const ROBOTS_TXT = resolve(PUBLIC_DIR, 'robots.txt');
const SITEMAP_XML = resolve(PUBLIC_DIR, 'sitemap.xml');
const INDEX_HTML = resolve(frontendDir, 'src/index.html');

const REQUIRED_PATHS = [
  '/health',
  '/agent',
  '/movies',
  '/movies/{id}',
  '/movies/{id}/trailer',
  '/movies/search',
];

const failures = [];
const fail = (message) => failures.push(message);

function validateOpenApi(raw, label) {
  let doc;
  try {
    doc = parseDocument(raw, { strict: true, uniqueKeys: true });
  } catch (error) {
    fail(`${label}: YAML parse threw: ${error.message}`);
    return;
  }
  if (doc.errors.length > 0) {
    fail(`${label}: YAML syntax error(s): ${doc.errors.map((e) => e.message).join('; ')}`);
    return;
  }
  const spec = doc.toJS();
  if (!spec || typeof spec !== 'object') {
    fail(`${label}: document is empty or not a mapping`);
    return;
  }
  if (typeof spec.openapi !== 'string' || !spec.openapi.startsWith('3.')) {
    fail(`${label}: openapi version must be 3.x`);
  }
  for (const field of ['title', 'version']) {
    if (!spec.info?.[field]) fail(`${label}: info.${field} is required`);
  }
  for (const path of REQUIRED_PATHS) {
    if (!spec.paths?.[path]?.get) fail(`${label}: missing GET path ${path}`);
  }
  if (!spec.components?.schemas?.Movie) fail(`${label}: components.schemas.Movie is required`);
  if (!spec.components?.securitySchemes?.bearerAuth) {
    fail(`${label}: components.securitySchemes.bearerAuth is required`);
  }
  const idParam = spec.paths?.['/movies/{id}']?.get?.parameters?.find(
    (p) => p?.name === 'id' || p?.$ref?.endsWith('/MovieId'),
  );
  if (!idParam) fail(`${label}: /movies/{id} must declare an id path parameter`);
}

function shaLikeEqual(a, b) {
  return Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;
}

function sync() {
  const raw = readFileSync(SOURCE_OPENAPI);
  validateOpenApi(raw.toString('utf8'), 'backend/api/openapi.yaml');
  if (failures.length) reportAndExit();
  mkdirSync(WELL_KNOWN_DIR, { recursive: true });
  writeFileSync(MIRROR_OPENAPI, raw);
  console.log('Synced backend/api/openapi.yaml -> frontend/public/.well-known/openapi.yaml');
}

function check() {
  // 1. Source contract must be valid YAML + OpenAPI 3 shape.
  const sourceRaw = readFileSync(SOURCE_OPENAPI);
  validateOpenApi(sourceRaw.toString('utf8'), 'backend/api/openapi.yaml');

  // 2. Public mirror must exist and be byte-identical (no contract drift).
  if (!existsSync(MIRROR_OPENAPI)) {
    fail('frontend/public/.well-known/openapi.yaml is missing — run `npm run agent:sync`');
  } else {
    const mirrorRaw = readFileSync(MIRROR_OPENAPI);
    validateOpenApi(mirrorRaw.toString('utf8'), 'frontend/public/.well-known/openapi.yaml');
    if (!shaLikeEqual(sourceRaw, mirrorRaw)) {
      fail(
        'OpenAPI drift: frontend/public/.well-known/openapi.yaml differs from backend/api/openapi.yaml — run `npm run agent:sync`',
      );
    }
  }

  // 3. Agent card must be valid JSON with the A2A-required basics.
  if (!existsSync(AGENT_CARD)) {
    fail('frontend/public/.well-known/agent-card.json is missing');
  } else {
    try {
      const card = JSON.parse(readFileSync(AGENT_CARD, 'utf8'));
      for (const field of ['name', 'description', 'url', 'version']) {
        if (typeof card[field] !== 'string' || card[field].trim() === '') {
          fail(`agent-card.json: "${field}" must be a non-empty string`);
        }
      }
      if (!Array.isArray(card.skills) || card.skills.length === 0) {
        fail('agent-card.json: "skills" must be a non-empty array');
      }
      for (const [i, skill] of (card.skills ?? []).entries()) {
        for (const field of ['id', 'name', 'description']) {
          if (typeof skill[field] !== 'string' || skill[field].trim() === '') {
            fail(`agent-card.json: skills[${i}].${field} is required`);
          }
        }
      }
    } catch (error) {
      fail(`agent-card.json: invalid JSON (${error.message})`);
    }
  }

  // 4. llms.txt must stay concise and link to the discovery surfaces.
  if (!existsSync(LLMS_TXT)) {
    fail('frontend/public/llms.txt is missing');
  } else {
    const llms = readFileSync(LLMS_TXT, 'utf8');
    const lines = llms.split(/\r?\n/);
    if (lines.length > 80) fail(`llms.txt is ${lines.length} lines (limit 80)`);
    for (const needle of ['/.well-known/openapi.yaml', '/.well-known/agent-card.json', '/api/v1/agent']) {
      if (!llms.includes(needle)) fail(`llms.txt must reference ${needle}`);
    }
  }

  // 5. robots.txt + sitemap.xml + security.txt must exist and be coherent.
  if (!existsSync(ROBOTS_TXT)) fail('frontend/public/robots.txt is missing');
  else {
    const robots = readFileSync(ROBOTS_TXT, 'utf8');
    for (const needle of ['Sitemap:', 'llms.txt']) {
      if (!robots.includes(needle)) fail(`robots.txt must include "${needle}"`);
    }
  }
  if (!existsSync(SITEMAP_XML)) fail('frontend/public/sitemap.xml is missing');
  else if (!readFileSync(SITEMAP_XML, 'utf8').includes('<urlset')) {
    fail('sitemap.xml must contain a <urlset> element');
  }
  if (!existsSync(SECURITY_TXT)) fail('frontend/public/.well-known/security.txt is missing');
  else if (!/^Contact:/m.test(readFileSync(SECURITY_TXT, 'utf8'))) {
    fail('security.txt must contain a Contact: line');
  }

  // 6. Hosting must actually publish dot-prefixed /.well-known files.
  const firebase = JSON.parse(readFileSync(resolve(frontendDir, 'firebase.json'), 'utf8'));
  const ignore = firebase.hosting?.ignore ?? [];
  if (ignore.some((pattern) => pattern === '**/.*' || pattern === '.*')) {
    fail('firebase.json hosting.ignore excludes dotfiles (would drop /.well-known/*)');
  }

  // 7. Angular build must copy public/.well-known explicitly (dotfolders are skipped by default).
  const angular = JSON.parse(readFileSync(resolve(frontendDir, 'angular.json'), 'utf8'));
  const project = angular.projects?.['angular-go-ssr-platform'];
  const assets = project?.architect?.build?.options?.assets ?? [];
  const copiesWellKnown = assets.some(
    (asset) => typeof asset === 'object' && asset?.input === 'public/.well-known',
  );
  if (!copiesWellKnown) {
    fail('angular.json build.options.assets must include an entry with input "public/.well-known"');
  }

  // 8. index.html must ship baseline SEO, Open Graph, Twitter and GEO discovery tags.
  if (!existsSync(INDEX_HTML)) {
    fail('frontend/src/index.html is missing');
  } else {
    const html = readFileSync(INDEX_HTML, 'utf8');
    for (const needle of [
      'name="description"',
      'name="robots"',
      'rel="canonical"',
      'property="og:title"',
      'property="og:description"',
      'name="twitter:card"',
      'rel="alternate" type="text/plain" href="/llms.txt"',
      'rel="alternate" type="application/json" href="/.well-known/agent-card.json"',
      'rel="service-desc" type="application/yaml" href="/.well-known/openapi.yaml"',
      'name="agent-discovery"',
    ]) {
      if (!html.includes(needle)) fail(`index.html must include ${needle}`);
    }
  }

  if (failures.length) reportAndExit();
  console.log('Agent discovery assets OK: OpenAPI synced, agent card valid, discovery files present.');
}

function reportAndExit() {
  for (const message of failures) console.error(`✗ ${message}`);
  process.exit(1);
}

const mode = process.argv[2];
if (mode === 'sync') sync();
else if (mode === 'check') check();
else {
  console.error('Usage: node scripts/agent-assets.mjs <sync|check>');
  process.exit(2);
}
