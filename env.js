import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Lightweight .env loader (no external deps)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = __dirname; // repo root (scripts live at root)

function parseEnv(content) {
  const vars = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function applyEnv(vars) {
  for (const [k, v] of Object.entries(vars)) {
    if (process.env[k] === undefined) {
      process.env[k] = v;
    }
  }
}

(() => {
  const envPath = path.join(rootDir, '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      applyEnv(parseEnv(content));
    } catch {}
  }
})();

export function ensureEnv(keys, messagePrefix = '[env] Missing required variables:') {
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`${messagePrefix} ${missing.join(', ')}. Please set them in .env or your environment.`);
  }
}

export function ensureOneOf(keys, label = '[env] One of required variables') {
  const exists = keys.some((k) => !!process.env[k]);
  if (!exists) {
    throw new Error(`${label} must be set: ${keys.join(' or ')}. Set in .env or your environment.`);
  }
}
