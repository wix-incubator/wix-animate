import { bundleIntoSkill } from '../../scripts/bundle.mjs';

await bundleIntoSkill('packages/cli/src/main.ts', 'scripts/wix-animate.mjs', {
  platform: 'node',
  format: 'esm',
  target: 'node20',
  banner: { js: '#!/usr/bin/env node\n' },
});
