# wix-animate

An agent skill for authoring web animations with [`@wix/interact`](https://github.com/wix/interact).

[![CI](https://github.com/wix-incubator/wix-animate/actions/workflows/ci.yml/badge.svg)](https://github.com/wix-incubator/wix-animate/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> [!WARNING]
> **Under construction.** The skill installs, but it can't author Experiences yet. The command-line
> tool and the preview runtime are placeholders.

`wix-animate` will teach coding agents to write, validate and preview **Experiences**. An Experience is
a JSON document that wraps an `@wix/interact` animation with its element map, styles and tunable
controls.

## Installation

```sh
npx skills add wix-incubator/wix-animate
```

This copies [`skills/wix-animate`](skills/wix-animate) into your project. The folder is self-contained:
its scripts need Node.js 20 or later and no other dependencies.

## Repository layout

| Path                                       | Contents                                                       |
| ------------------------------------------ | -------------------------------------------------------------- |
| [`skills/wix-animate`](skills/wix-animate) | The skill itself, and the only thing this repo releases        |
| [`packages/cli`](packages/cli)             | Source of the command-line tool bundled into the skill         |
| [`packages/preview`](packages/preview)     | Source of the browser runtime the skill uses for previews      |
| [`packages/skill`](packages/skill)         | Tests for the skill folder, and a check for non-public content |
| [`scripts`](scripts)                       | Bundling helper shared by the packages                         |

The packages are private workspaces and aren't published to npm.

## Development

You need the Node.js version in [`.nvmrc`](.nvmrc) and [Corepack](https://github.com/nodejs/corepack),
which provides the right version of Yarn.

```sh
corepack enable
yarn install
yarn build
yarn test
```

| Command                | What it does                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| `yarn build`           | Bundles the CLI and preview runtime into `skills/wix-animate`       |
| `yarn check:generated` | Fails if the committed bundles are out of date                      |
| `yarn check:public`    | Fails if a tracked file has internal terms or a non-public registry |
| `yarn typecheck`       | Type-checks every package                                           |
| `yarn lint`            | Runs ESLint                                                         |
| `yarn format`          | Formats the repo with Prettier; `yarn format:check` only reports    |
| `yarn test`            | Runs the tests in every package                                     |

The bundles are committed, because installing the skill only copies files. After changing `packages/cli`
or `packages/preview`, run `yarn build` and commit the result.

[`AGENTS.md`](AGENTS.md) has more detail on the conventions, for coding agents and people alike.

## License

[MIT](LICENSE)
