import { expect, it } from 'vitest';
import { startPreview } from '../src/index';

it('says that preview is not implemented yet', () => {
  expect(() => startPreview()).toThrow('not implemented');
});
