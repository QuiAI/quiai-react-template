import { build } from 'vite'

process.env.VITE_ROUTER_HISTORY_MODE = 'hash'
await build({ mode: 'prod' })
