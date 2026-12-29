# AGENTS.md

Instructions for coding agents working **on** this repo. The instructions for agents that **use** the
skill are in `skills/wix-animate/SKILL.md`.

## What this is

A Yarn 4 workspaces monorepo that releases one thing: the agent skill in `skills/wix-animate`, installed
with `npx skills add wix-incubator/wix-animate`. The packages in `packages/` are private and exist to
build and test that folder.

It's at an early stage. The CLI has no commands, `startPreview()` throws, and `SKILL.md` says that the
skill isn't ready. Don't document planned features as if they work.

## Layout

- `skills/wix-animate/SKILL.md`: written by hand; edit it in place
- `skills/wix-animate/scripts/wix-animate.mjs`: generated from `packages/cli/src/main.ts`
- `skills/wix-animate/assets/preview.js`: generated from `packages/preview/src/index.ts`
- `packages/cli`: command-line tool. `run.ts` holds the logic and `main.ts` connects it to the process
- `packages/preview`: browser runtime, bundled as an IIFE with the global `WixAnimatePreview`
- `packages/skill`: tests for the skill folder, and the `check:public` script
- `scripts/bundle.mjs`: the esbuild helper that both `build.mjs` files use

## Commands

Use the Node.js version in `.nvmrc`, and Yarn through Corepack. Don't use npm or pnpm to install.

```sh
yarn install
yarn build             # regenerate the bundles in skills/wix-animate
yarn test
yarn vitest run packages/cli/test/run.test.ts   # one test file
```

Run everything from the repo root. The tools are root dependencies, so `yarn workspace <name> test` fails
with `command not found`.

Before you finish, run what CI runs:

```sh
yarn check:public && yarn check:generated && yarn typecheck && yarn lint && yarn format:check && yarn test
```

## Rules

### Generated files

- Never edit `skills/wix-animate/scripts/` or `skills/wix-animate/assets/` by hand. Change the source in
  `packages/`, run `yarn build`, and commit the output with the source.
- Rebuild after changing a bundled dependency or the esbuild version too. CI fails if the output differs.

### The skill folder is self-contained

- Installing the skill copies the folder and nothing else. Its files can't import from `packages/` or
  `node_modules`, or link to anything outside the folder.
- The CLI bundle has to run on Node.js 20, which is older than the version used for development.
- The preview bundle has to stay an IIFE, so that a page opened from disk can inline it.
- In `SKILL.md`, `name` must match the folder name, and `description` must be on one line of at most
  1024 characters.

### This repo is public

- Don't add internal Wix domains, private repo names, Wix component ids or types, or Wix Studio theme
  variables to any file, including docs, tests, comments and commit messages. Use generic selectors,
  such as `#hero`, in examples.
- `yarn check:public` only reads files that git tracks, so stage new files before you run it. Without the
  `PRIVATE_TERMS` environment variable it checks only the built-in terms, so a pass isn't proof.

### Dependencies

- `yarn.lock` and `.yarnrc.yml` may only point at `https://registry.npmjs.org`. If you installed through
  another registry, remove the `__archiveUrl` values it left in `yarn.lock` and install again.
- Yarn refuses versions published in the last 14 days, except for `@wix/*`. Choose an older version
  instead of lowering `npmMinimalAgeGate`.

### Code

- Everything is an ES module. TypeScript is strict and only type-checks; esbuild produces the output.
- Build and tooling scripts are `.mjs` files with JSDoc types.
- `run()` in the CLI returns an exit code and writes through the `out` and `err` callbacks. Keep process
  access in `main.ts`, so that tests can call `run()` directly.
- The CLI exits with 0 on success and 2 on a usage error, with errors on stderr only.
- Tests use Vitest and live in each package's `test/` folder.
