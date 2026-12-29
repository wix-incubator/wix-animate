// Fails if a tracked file contains something that shouldn't be in a public repo.
//
// The terms below are already visible to anyone. Terms that are themselves
// private go in the PRIVATE_TERMS environment variable, one per line. In CI it
// comes from a repository secret, so pull requests from forks run without it.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const INTERNAL_TERMS = [
  { pattern: /wixpress/i, reason: 'internal Wix domain' },
  { pattern: /wix-private/i, reason: 'private GitHub organization' },
  { pattern: /#comp-/, reason: 'Wix component id' },
  { pattern: /--wst-/, reason: 'Wix Studio theme variable' },
  { pattern: /\bwixui\./, reason: 'Wix component type' },
];

const PUBLIC_REGISTRIES = new Set(['registry.npmjs.org']);

// These have to name the terms they look for.
const SKIPPED_FILES = new Set([
  'packages/skill/scripts/check-public.mjs',
  'packages/skill/test/check-public.test.ts',
]);

/** @param {string} value */
export function parsePrivateTerms(value) {
  return value
    .split(/\r?\n/)
    .map((term) => term.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * @param {string} file Path from the repo root.
 * @param {string} text
 * @param {string[]} [privateTerms] Lowercase terms.
 * @returns {string[]} One message per problem.
 */
export function findProblems(file, text, privateTerms = []) {
  if (SKIPPED_FILES.has(file)) return [];

  const isRegistryFile = ['yarn.lock', '.yarnrc.yml'].includes(path.basename(file));
  /** @type {string[]} */
  const problems = [];

  text.split('\n').forEach((line, index) => {
    const where = `${file}:${index + 1}`;

    for (const { pattern, reason } of INTERNAL_TERMS) {
      if (pattern.test(line)) problems.push(`${where}: ${reason}`);
    }

    // CI logs are public, so don't say which term matched.
    const lowerCaseLine = line.toLowerCase();
    if (privateTerms.some((term) => lowerCaseLine.includes(term))) {
      problems.push(`${where}: private term`);
    }

    if (isRegistryFile) {
      // Yarn percent-encodes the tarball URLs it stores in the lockfile, and
      // encodes them twice for packages it patches, such as TypeScript.
      const decoded = line.replaceAll(/%(?:25)*3a/gi, ':').replaceAll(/%(?:25)*2f/gi, '/');
      for (const [, host] of decoded.matchAll(/https?:\/\/([^/\s"'#]+)/g)) {
        if (!PUBLIC_REGISTRIES.has(host)) problems.push(`${where}: registry is not public npm`);
      }
    }
  });

  return problems;
}

function main() {
  const privateTerms = parsePrivateTerms(process.env.PRIVATE_TERMS ?? '');
  if (privateTerms.length === 0) {
    console.warn('PRIVATE_TERMS is not set, so only the built-in terms are checked.');
  }

  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
  const problems = files.flatMap((file) =>
    findProblems(file, readFileSync(path.join(root, file), 'utf8'), privateTerms),
  );

  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Checked ${files.length} files.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
