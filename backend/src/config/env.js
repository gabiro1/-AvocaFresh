import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const configDir = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(configDir, '..', '..');
const initialEnvKeys = new Set(Object.keys(process.env));

function setEnvValue(key, value, overwrite = true) {
  if (initialEnvKeys.has(key)) {
    return;
  }

  if (!overwrite && process.env[key] !== undefined) {
    return;
  }

  process.env[key] = value;
}

function parseEnvFile(filePath, { overwrite = true } = {}) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const contents = fs.readFileSync(filePath, 'utf8');

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const normalized = line.startsWith('export ') ? line.slice(7).trim() : line;
    const equalsIndex = normalized.indexOf('=');
    if (equalsIndex === -1) {
      continue;
    }

    const key = normalized.slice(0, equalsIndex).trim();
    if (!key) {
      continue;
    }

    let value = normalized.slice(equalsIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      const commentIndex = value.indexOf(' #');
      if (commentIndex !== -1) {
        value = value.slice(0, commentIndex).trim();
      }
    }

    setEnvValue(key, value, overwrite);
  }
}

parseEnvFile(path.join(backendRoot, '.env'));
parseEnvFile(path.join(backendRoot, '.env.local'));

if (process.env.NODE_ENV !== 'production') {
  parseEnvFile(path.join(backendRoot, '.env.example'), { overwrite: false });
}
