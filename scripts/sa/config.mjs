import { loadConfig } from 'c12'

// Soybean Admin v2.3.1 · packages/scripts/src/config/index.ts
const defaultOptions = {
  cwd: process.cwd(),
  ncuCommandArgs: ['--deep', '-u'],
  changelogOptions: {},
  gitCommitVerifyIgnores: [
    /^Merge (?:pull request|branch |tag |remote-tracking branch|.+ into )/,
    /^[Rr]evert /,
    /^(?:amend|fixup|squash)!/,
    /^Merged (?:.+ (?:in|into) |PR .+: )/,
    /^Automatic merge/,
    /^Auto-merged .+ into /,
  ],
}

export async function loadCliOptions(overrides = {}, cwd = process.cwd()) {
  const { config } = await loadConfig({
    name: 'soybean',
    defaults: defaultOptions,
    overrides,
    cwd,
    packageJson: true,
  })
  return config
}
