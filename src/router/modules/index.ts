import { handleModuleRoutes } from '@/utils/router/module'

const modules = import.meta.glob<{ default: AuthRoute.Route }>(['./*.ts', '!./index.ts'], {
  eager: true,
})
export const routes = handleModuleRoutes(modules)
