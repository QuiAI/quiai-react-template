const command = process.argv[2]
if (command === 'cleanup' || command === 'gen-route') {
  process.argv.splice(2, 1)
  if (command === 'cleanup') await import('./cleanup.mjs')
  else await import('./gen-route.mjs')
} else {
  if (!command || command === '--help' || command === '-h') {
    console.log(
      '  gen-route [name] [--param id] [--dry-run]\n  cleanup [--cleanupDir dist,node_modules/.vite] [--dry-run]',
    )
  }
  await import('./sa/index.mjs')
}
