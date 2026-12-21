declare namespace Api {
  /**
   * namespace Route
   *
   * backend api module: "route"
   */
  namespace Route {
    type ElegantConstRoute = Omit<AuthRoute.Route, 'component' | 'children'> & {
      component?: string
      children?: MenuRoute[]
    }

    interface MenuRoute extends ElegantConstRoute {
      id: string
    }

    interface UserRoute {
      routes: MenuRoute[]
      home: string
    }
  }
}
