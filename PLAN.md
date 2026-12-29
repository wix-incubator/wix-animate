# Plan: `wix-animate`, an open-source Experience authoring skill

> **Internal draft: review before committing.** This repo is public, and this file names private
> repos and describes internal schemas.

## Goal

Build a new, standalone open-source project that exports one agent skill, `wix-animate`. It works in
any local agentic coding environment and authors Experiences for `@wix/interact`.

- The skill lives in `skills/wix-animate/` and installs with
  `npx skills add wix-incubator/wix-animate`.
- `interact-xp` is the reference. Only the parts approved in the [duplication list](#duplication-list)
  are brought over, with Wix-specific and Wix Studio-specific content removed.
- The Experience JSON it produces validates against the published `@wix/interact-experience` schema,
  so it stays valid for importing into Wix.
- How an Experience gets into Wix (web UI, CLI, AI chat plugin or other) is outside this repo.

## Status

| Item           | State                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| Baseline       | `interact-xp` `origin/master` at `0eb370e` (2026-12-23)                                |
| Read so far    | Schema, validator core, prompt package, skill and its CLI, renderer pipeline           |
| Not yet read   | Controls package (deferred), most individual validation rules, most tests              |
| License        | MIT, copied from `wix/interact` (copyright Wix.com Ltd.)                               |
| Implementation | Phase 1: decisions made, packages not published. Phase 2: done locally, CI not run yet |

## Decisions

| #   | Topic                               | Decision                                                                               | Status   |
| --- | ----------------------------------- | -------------------------------------------------------------------------------------- | -------- |
| 1a  | Import surface                      | Out of scope. The skill must work in any local agentic coding environment              | Decided  |
| 1b  | Mapping selectors to Wix components | Deferred                                                                               | **Open** |
| 2   | Source code                         | Don't release `interact-xp`. Duplicate approved parts into this standalone project     | Decided  |
| 2a  | Which parts to duplicate            | See the [duplication list](#duplication-list)                                          | Decided  |
| 3   | Recipes                             | Leave out for now                                                                      | **Open** |
| 4   | Schema                              | Publish `@wix/interact-experience` to public npm and depend on it here                 | Decided  |
| 4a  | Renderer                            | Publish `@wix/interact-experience-renderer` to public npm and use it for local preview | Decided  |
| 5   | Skill name                          | `wix-animate`                                                                          | Decided  |
| 6   | Controls panel UI                   | Deferred                                                                               | Deferred |
| 7   | Repo structure                      | Monorepo with a `packages/` directory                                                  | Decided  |

### 1b. Selector mapping

Until this is settled, the skill keeps page-specific selectors in `elements` where possible, so a
future mapping step has less to rewrite. Questions to answer later:

- Who maps `elements.*.selector` to Wix components: the user, an importer or an agent?
- What happens to descendant selectors in `styles` and `interact` when the DOM structure differs?

### 3. Recipes

89 of the 90 internal recipes mention Wix-specific terms, mostly `comp-` ids. If this is reopened, the
public `wix/interact` repo has about 95 MIT-licensed examples to adapt.

## Publishing the packages

This happens in `interact-xp` and comes first, because the CLI depends on both packages.

| Package                             | Used here for                                                      |
| ----------------------------------- | ------------------------------------------------------------------ |
| `@wix/interact-experience`          | Schema, validator, error docs, control resolver and controls store |
| `@wix/interact-experience-renderer` | Previewing Experiences in local development                        |

None of what they export needs duplicating. The renderer depends on the schema package, so publish the
schema package first.

Only the compiled output is published, under MIT; the source stays private. The edits below marked done
are on the `public-npm-release` branch of `interact-xp`. Wix CI publishes the packages after it merges.

**Both packages**

- [ ] Check whether they are already on public npm. Their `publishConfig` targets the public registry,
      but public npm is blocked on the development machine, so check from elsewhere
- [x] Change the license from `UNLICENSED` to MIT and add a license file. This project bundles both
      packages into the skill, so publishing alone isn't enough
- [x] Point `repository` at a public URL, or remove it. Removed
- [x] Leave `.tsbuildinfo` files out of the published package
- [x] Stop building source maps and declaration maps, which expose the source
- [ ] Confirm that the `wix.artifact` block in `package.json`, which holds an internal group id, can be
      public
- [ ] Merge the pull request and check that Wix CI publishes both packages
- [ ] Install them from a machine that doesn't use the internal registry

**Schema package**

- [x] Remove mentions of the internal document store from comments, error text and constant names, and
      the Wix component type from the README
- [x] Agree that the breakpoint and parts-contract APIs become public as compiled output

**Renderer**

- [x] Replace the `#comp-` examples in the README and one source comment
- [ ] Confirm its dependencies are on public npm: `@wix/interact`, `@wix/motion`,
      `@wix/motion-presets` and `@wix/splittext`

## Duplication list

Decided on 2026-12-29: every item follows its recommendation. Line counts are approximate.

### Code

C1, the renderer, is settled: it's published instead of duplicated (decision 4a).

| ID  | Part                                  | Source in `interact-xp`                                       | Why it's needed                                             | Changes                                                          | Recommendation | Decision |
| --- | ------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- | -------------- | -------- |
| C2  | `validate` command                    | `skill-animate-xp/scripts/xp.mjs`, `scripts/lib/commands.mjs` | Core of the skill                                           | Rewrite small; keep exit codes 0/1/2 and per-error `means`/`fix` | Yes            | Yes      |
| C3  | `effects` command and preset list     | same files, `interact-experience-prompt/src/presets.ts`       | Tells the agent which presets exist                         | None                                                             | Yes            | Yes      |
| C4  | Interact rules sync script (70 lines) | `interact-experience-prompt/scripts/sync-interact-rules.ts`   | Generates a reference from the public `@wix/interact` rules | Output Markdown instead of TypeScript                            | Yes            | Yes      |
| C5  | CLI and packaging tests               | `skill-animate-xp/scripts/{cli,commands,pack}.test.mjs`       | Regression cover for C2 and C3                              | Keep only the cases for commands that remain                     | Yes            | Yes      |

### Guidance text

| ID  | Part                               | Source in `interact-xp`                                        | Why it's needed                                | Changes                                                                | Recommendation | Decision       |
| --- | ---------------------------------- | -------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------- | -------------- | -------------- |
| G1  | Skill workflow                     | `skill-animate-xp/SKILL.md`                                    | Basis for the new `SKILL.md`                   | Remove recipes, presets by id, `prompt`, build steps, `#comp-` rules   | Yes            | Yes            |
| G2  | Experience model                   | `skill-animate-xp/references/experience-model.md`              | Elements, styles, controls, bindings           | Generic selectors; remove `__wrapper`                                  | Yes            | Yes            |
| G3  | Validation and salvage             | `skill-animate-xp/references/validation.md`                    | Repairing invalid output                       | Minor                                                                  | Yes            | Yes            |
| G4  | Reduced motion                     | `skill-animate-xp/references/reduced-motion.md`                | Accessibility review step                      | Minor                                                                  | Yes            | Yes            |
| G5  | Authoring guidance                 | `interact-experience-prompt/src/authoring-guidance.ts`         | Pitfalls the validator can't catch             | Remove `--wst-*` colors and editor mentions                            | Yes            | Yes            |
| G6  | Layout guidance                    | `LAYOUT_MERGE` in `interact-experience-prompt/src/sections.ts` | Animating existing content without breaking it | Remove recipe mentions                                                 | Yes            | Yes            |
| G7  | Experience-specific interact rules | `interact-experience-prompt/src/interact-rules.ts`             | How `interact` differs inside an Experience    | None                                                                   | Yes            | Yes            |
| G8  | Selector grounding                 | `SELECTOR_GROUNDING` in `sections.ts`                          | Prevents invented selectors                    | Rewrite: any selector matching the intended elements, preferring `#id` | Yes, rewritten | Yes, rewritten |
| G9  | CLI reference                      | `skill-animate-xp/references/xp-cli.md`                        | Documents the commands                         | Mostly covers dropped commands, so write a new one                     | No             | No             |
| G10 | Full Experience spec (2,400 lines) | `experience-spec.md`                                           | Human-readable background                      | Overlaps G2 and the package README                                     | No             | No             |

### Examples and evals

| ID  | Part                    | Source in `interact-xp`                        | Why it's needed                  | Changes                                                 | Recommendation | Decision |
| --- | ----------------------- | ---------------------------------------------- | -------------------------------- | ------------------------------------------------------- | -------------- | -------- |
| E1  | Six example Experiences | `skill-animate-xp/examples/experiences/*.json` | Show how the layers fit together | Replace `#comp-` ids; add a matching HTML page for each | Yes            | Yes      |
| E2  | Ten evals and fixtures  | `skill-animate-xp/evals`                       | Measure whether the skill works  | Drop recipe cases; most fixtures are already generic    | Yes            | Yes      |

### Not proposed

- **Covered by the published packages:** schema, validator, error docs, resolver, controls store,
  renderer and its React provider
- **Replaced by reference files:** `prompt` and `repair` commands and their builders
- **Wix-specific:** hosted mode and templates, Animate panel and preset ids, the Ani-Mate corpus and
  sync scripts, editor breakpoint prompts, internal build and registry config
- **Deferred or unneeded:** controls package, playground app, stale-build checks

Preset parameters come from the public MIT-licensed `wix/interact` repo, not from `interact-xp`.

## Constraints on the work

### The skill must be self-contained

`npx skills` copies a folder and doesn't install dependencies. The CLI is therefore a committed bundle
that includes the schema package and everything else it needs. The preview runtime is a second bundle
built from the renderer.

### Some valid Experiences may not save in Wix

The Experience schema and Wix's stored schema differ. See
[Experience schema discrepancies](#experience-schema-discrepancies) for the list and how the skill
handles each one.

### Keep the internal npm registry out

The `@wix` scope resolves to `npm.dev.wixpress.com` on the current development machine. This repo
needs its own `.yarnrc.yml` pointing at the public registry, and a CI check on lockfile URLs. Yarn 4
doesn't read `.npmrc`.

To install where public npm is blocked, set `YARN_NPM_REGISTRY_SERVER` to the internal registry for that
command. Adding or updating a dependency that way writes internal `__archiveUrl` values into `yarn.lock`;
remove them and install again before committing. `yarn check:public` reports any that are left.

## Experience schema discrepancies

- **Experience schema:** `@wix/interact-experience` in `interact-xp` at `0eb370e`
- **Stored schema:** the `experiences`, `controls` and `effects` namespaces in `document-management`,
  current as of 2026-12-29

I compared these by reading them. I haven't run Wix's validator, so whether it rejects, strips or
converts each case is unconfirmed.

### A. Allowed by the Experience schema, not by the stored schema

These can pass validation here and still fail or lose data in Wix.

| #   | Field                                         | Experience schema          | Stored schema                               | What the skill does                              |
| --- | --------------------------------------------- | -------------------------- | ------------------------------------------- | ------------------------------------------------ |
| A1  | `interactions[].trigger`                      | Includes `pageVisible`     | No `pageVisible`                            | Warn; don't use it                               |
| A2  | `transition.styleProperties`                  | Array of `{ name, value }` | Object of name to value                     | Warn; use `transitionProperties`                 |
| A3  | `type` on effect refs in a sequence           | Optional                   | Required                                    | Warn; always set `type: "time"`                  |
| A4  | `namedEffect.type`                            | Any non-empty string       | Fixed list, covering all current presets    | Warn on unknown presets                          |
| A5  | `namedEffect` parameters                      | Any                        | Specific names, types and values per preset | Document parameters per preset; consider a check |
| A6  | `sequenceId` in `interact.sequences` entries  | Allowed                    | Only on an interaction's sequences          | Warn; omit it                                    |
| A7  | Unknown keys on inline and registry sequences | Pass validation            | Not defined                                 | Warn on unknown keys                             |
| A8  | Keyframe `offset`                             | String or number           | Number                                      | Warn; use a number                               |

A3 already happens in practice: the bundled split-text example omits `type`.

### B. Top-level structure

| #   | Field                           | Experience schema        | Stored schema                                                                    | What the skill does                              |
| --- | ------------------------------- | ------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------ |
| B1  | `$schema`, `id`, `name`         | Required                 | Not defined                                                                      | Keep; required for a valid Experience            |
| B2  | `description`, `meta`           | Optional                 | Not defined                                                                      | Keep; nothing may depend on them                 |
| B3  | `disableWhen`                   | Optional                 | Not defined                                                                      | Prefer `reducedMotionPolicy` or media conditions |
| B4  | `controls`                      | Inline objects with `id` | References to separate items, with no `id` property                              | Keep inline; converting them is an import step   |
| B5  | `version`                       | Rejected as unknown      | Optional; its type notes say a missing value means legacy preset parameter names | Leave out; an import step must set it            |
| B6  | `composition`, `selectedPreset` | Rejected as unknown      | Optional                                                                         | Leave out; Wix-only data                         |

B3 and B5 carry the most risk. Losing `disableWhen` would drop reduced-motion handling, and a missing
`version` could cause current preset parameters to be read as legacy ones.

### C. Stricter in the Experience schema

Output from this skill satisfies both sides. These only matter when reading an Experience back from Wix.

| #   | Field                            | Experience schema                                     | Stored schema                       |
| --- | -------------------------------- | ----------------------------------------------------- | ----------------------------------- |
| C1  | `interact.conditions` type       | `media`, `selector`                                   | Also `host`                         |
| C2  | `elements.*`                     | `selector` required, nothing else                     | `selector` optional; also `asClass` |
| C3  | Style rules                      | Need a `key` or `selector`                            | Neither required                    |
| C4  | Effect source                    | Exactly one of `namedEffect` or `keyframeEffect`      | Both optional                       |
| C5  | State effects                    | Exactly one of `transition` or `transitionProperties` | Both optional                       |
| C6  | `keyframeEffect`                 | `name` and at least one keyframe required             | Both optional                       |
| C7  | Effects inside a sequence        | Time effects only                                     | Time, scrub or state                |
| C8  | `$splitText.type`                | Required; several types need `nested: "flatten"`      | Optional, no such rule              |
| C9  | `$splitText.wrapperStyle` values | Strings                                               | Strings or numbers                  |
| C10 | `params`                         | Limited to the trigger's own fields                   | One shared set for all triggers     |

### Resolving them

The long-term fix is to align the schemas in `interact-xp` and `document-management`. A1, A2, A3 and
B3 are the best candidates. Until then, `validate` reports group A as portability warnings.

## Target layout

A Yarn 4 workspaces monorepo, the same setup as `wix/interact`.

```
package.json              private root: workspaces ["packages/*"], shared scripts
.yarnrc.yml               public npm registry
tsconfig.base.json
scripts/                  shared bundling helper
packages/
  cli/                    validate, effects and preview commands; selector and portability checks
    src/  test/
  preview/                browser runtime for preview, built on the published renderer
    src/  test/
  skill/                  tooling for the skill
    scripts/              generates interact rules and preset references; checks for internal terms
    test/                 examples validate, skill folder is self-contained
    evals/                evals and fixtures
skills/
  wix-animate/            what `npx skills` installs
    SKILL.md
    references/           model, layout, interact rules, presets, validation, reduced motion, CLI
    examples/             Experiences with matching HTML
    scripts/              CLI bundle, built from packages/cli (committed)
    assets/               preview bundle, built from packages/preview (committed)
```

- **The skill stays in the root `skills/` directory**, not in `packages/`, so `npx skills` finds it and
  installs only that folder.
- **Hand-written files are edited in place** in `skills/wix-animate/`: `SKILL.md`, the examples and most
  references. Generated files there are never edited by hand.
- **`yarn build` updates the generated files:** both bundles, the interact rules and the preset
  reference. CI rebuilds and fails if the committed copies differ.
- **All workspace packages are private in v1.** The skill is the only thing this repo releases. The
  schema and renderer packages stay in `interact-xp` and are installed from npm.

## Phases

### 1. Settle the inputs

- [x] Decide each item in the duplication list
- [ ] Publish the schema package, then the renderer, following the checklists above

**Done when** every item has a decision and both packages install from public npm.

### 2. Set up the monorepo

- [x] Root workspace with `packages/cli`, `packages/preview` and `packages/skill`
- [x] Public registry in `.yarnrc.yml`
- [x] Shared TypeScript, test, lint and bundler setup
- [x] `yarn build` that writes generated files into `skills/wix-animate/`
- [x] CI that fails on outdated generated files, internal terms or internal registry URLs
- [ ] Add a `PRIVATE_TERMS` repository secret listing private repo names, one per line. The check reads it
      so that those names don't appear in this public repo
- [ ] Remove this file from the repo or make it public-safe first: the check rejects it as it stands

**Done when** CI passes with placeholder packages and `npx skills` finds the skill in a local checkout.

### 3. Build the CLI and preview

In `packages/cli` and `packages/preview`.

- [ ] `validate <file> [--html page.html]`: strict validation, warnings for
      [group A discrepancies](#experience-schema-discrepancies), and a check that
      `elements` selectors match the page, which `interact-xp` doesn't have
- [ ] `effects`: lists presets
- [ ] `preview <file> --html page.html`: writes a standalone page that runs the
      published renderer with each control's default value
- [ ] Bundle both into the skill folder with no runtime dependencies, along with the license notices of
      the packages they include

**Done when** the CLI bundle runs from an empty directory with only Node installed.

### 4. Write the skill

- [ ] `SKILL.md` and reference files from the approved guidance
- [ ] Generated interact rules and preset parameters, from `packages/skill`
- [ ] Examples with matching HTML

**Done when** every example validates with no warnings and previews correctly.

### 5. Test it

- [ ] Adapt the evals in `packages/skill/evals`
- [ ] Install with `npx skills` into an empty project and run the full workflow
- [ ] Repeat in at least two agent environments, such as Claude Code and Cursor

**Done when** the evals pass in both.

### 6. Release

- [ ] README and contributing guide
- [ ] Remove this file or replace it with a public version

**Done when** a clean install from the public repo works.

## Out of scope for v1

- Importing into Wix and mapping selectors to Wix components
- Recipes
- Controls panel UI
- React bindings
- Per-breakpoint control authoring (the schema field stays)
