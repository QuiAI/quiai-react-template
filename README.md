# Quiteer React Template

A feature-first Vite and React starter with strictly typed routes and one verification command. This first batch includes the engineering foundation; the workbench, theme and private shadcn registry are separate batches.

## Start

Install the Node version specified in `.node-version` and enable the pnpm version from `package.json` (for example with Corepack).

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm verify
```

`pnpm verify` runs TypeScript, Oxlint, Oxfmt's read-only format check, and a production build. `pnpm format` writes formatting changes. A normal install in a Git checkout registers a pre-commit lint and format check; CI runs the full gate without installing hooks.

See [AGENTS.md](AGENTS.md) for the directory map and rules.
