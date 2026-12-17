# AGENTS.md

## Start here

- Use the Node version in `.node-version` and pnpm version in `package.json`.
- Install: `pnpm install --frozen-lockfile`; start: `pnpm dev`.
- After changes run `pnpm verify`; run `pnpm format` if the format check fails.

## Where code goes

- `src/app/` owns routing, layout and app-wide providers. Start at `src/app/router.tsx` to find a route.
- Keep pages, components, hooks, stores and types together under `src/features/<module>/`. Add folders only when files need them.
- `src/components/ui/` is for reusable shadcn primitives. It must not import feature code. `src/lib/` is for tools without feature dependencies.
- Cross-feature imports use an explicit public export; don't reach into another feature's internals.

## UI and state

- Reuse existing UI first. Once the private registry is connected, check `@quiteer` before adding another primitive. Use `shadcn view` or `add --dry-run` and review file targets and dependencies before installing. Don't silently overwrite customized components.
- Use semantic theme tokens and complete, statically discoverable Tailwind classes. Don't hardcode feature theme colors.
- Preserve keyboard access, focus, and accessible names. Keep loading, empty, and error states distinct.
- Use React for local state, Zustand for shared client state, and URL search for shareable filters.
- Narrow unknown values and possibly missing indexes instead of bypassing strict types.

## Done

- `pnpm verify` must pass. For UI changes also check the affected interaction and both themes.
- Don't weaken checks to make them pass. Never commit credentials; registry tokens must never use a `VITE_` prefix.
- Report what changed, what passed, and what wasn't tested.
