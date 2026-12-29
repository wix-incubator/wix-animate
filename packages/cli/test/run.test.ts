import { describe, expect, it } from 'vitest';
import { run } from '../src/run';

function runWith(...args: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const code = run(args, { out: (text) => out.push(text), err: (text) => err.push(text) });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

describe('run', () => {
  it.each([[[]], [['--help']], [['-h']]])('prints usage and exits 0 for %j', (args) => {
    const result = runWith(...args);
    expect(result.code).toBe(0);
    expect(result.out).toContain('Usage: wix-animate');
    expect(result.err).toBe('');
  });

  it('exits 2 and writes only to stderr for an unknown command', () => {
    const result = runWith('nope');
    expect(result.code).toBe(2);
    expect(result.out).toBe('');
    expect(result.err).toContain('unknown command "nope"');
  });
});
