/**
 * Routes Module - Happy MPM Website
 * Central export for all route-related configurations
 */

export {
  default as routes,
  ROUTE_CATEGORIES,
  ROUTES,
  getRouteById,
  getRouteByPath,
  getRoutesByCategory,
  getNavRoutes,
  getRouteName,
  generatePath,
  matchRoute,
  generateBreadcrumb,
  routeStats,
} from './routesConfig';

