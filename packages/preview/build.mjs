import { bundleIntoSkill } from '../../scripts/bundle.mjs';

// An IIFE, so a preview page can inline it and still work when opened from disk.
await bundleIntoSkill('packages/preview/src/index.ts', 'assets/preview.js', {
  platform: 'browser',
  format: 'iife',
  globalName: 'WixAnimatePreview',
  target: 'es2022',
});
