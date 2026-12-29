import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const skillDir = fileURLToPath(new URL('../../../skills/wix-animate', import.meta.url));

describe('SKILL.md', () => {
  const [, frontmatter = ''] =
    /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(path.join(skillDir, 'SKILL.md'), 'utf8')) ?? [];

  it('is named after its folder', () => {
    expect(frontmatter).toMatch(/^name: wix-animate$/m);
  });

  it('has a description within the 1024-character limit', () => {
    const [, description = ''] = /^description: (.+)$/m.exec(frontmatter) ?? [];
    expect(description).not.toBe('');
    expect(description.length).toBeLessThanOrEqual(1024);
  });
});

describe('a copy of the skill folder', () => {
  let copy: string;

  beforeAll(() => {
    copy = mkdtempSync(path.join(tmpdir(), 'wix-animate-'));
    cpSync(skillDir, copy, { recursive: true });
  });
  afterAll(() => rmSync(copy, { recursive: true, force: true }));

  it('runs the CLI with nothing else installed', () => {
    const cli = path.join(copy, 'scripts/wix-animate.mjs');
    const output = execFileSync(process.execPath, [cli, '--help'], { cwd: copy, encoding: 'utf8' });
    expect(output).toContain('Usage: wix-animate');
  });

  it('has a preview script that defines its global', () => {
    const script = readFileSync(path.join(copy, 'assets/preview.js'), 'utf8');
    const preview = new Function(`${script}\nreturn WixAnimatePreview;`)();
    expect(preview.startPreview).toBeTypeOf('function');
  });
});
