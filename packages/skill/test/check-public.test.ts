import { describe, expect, it } from 'vitest';
import { findProblems, parsePrivateTerms } from '../scripts/check-public.mjs';

describe('findProblems', () => {
  it.each([
    'see https://npm.dev.wixpress.com/',
    'git@github.com:wix-private/example.git',
    '{ "selector": "#comp-abc" }',
    'color: var(--wst-accent-1)',
    "type: 'wixui.Image'",
  ])('reports the internal term in %j', (line) => {
    expect(findProblems('docs/a.md', `ok\n${line}`)).toEqual([
      expect.stringMatching(/^docs\/a\.md:2: /),
    ]);
  });

  it('allows public Wix names', () => {
    const text = 'Use @wix/interact from https://github.com/wix/interact on Wix.';
    expect(findProblems('docs/a.md', text)).toEqual([]);
  });

  it('reports a private term without repeating it', () => {
    const terms = parsePrivateTerms('\nSecret-Repo\n');
    expect(findProblems('a.md', 'from secret-repo', terms)).toEqual(['a.md:1: private term']);
  });

  it('reports lockfile tarball URLs that are not on public npm', () => {
    const lock = (host: string) =>
      `  resolution: "a@npm:1.0.0::__archiveUrl=https%3A%2F%2F${host}%2Fa%2F-%2Fa-1.0.0.tgz"`;
    expect(findProblems('yarn.lock', lock('npm.example.com'))).toHaveLength(1);
    expect(findProblems('yarn.lock', encodeURIComponent(lock('npm.example.com')))).toHaveLength(1);
    expect(findProblems('yarn.lock', lock('registry.npmjs.org'))).toEqual([]);
  });

  it('reports a registry that is not public npm', () => {
    const config = 'npmRegistryServer: "https://npm.example.com"';
    expect(findProblems('.yarnrc.yml', config)).toHaveLength(1);
    expect(findProblems('docs/a.md', config)).toEqual([]);
  });
});
