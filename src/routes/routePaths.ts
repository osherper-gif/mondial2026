export const routePaths = {
  landing: '/',
  profileSetup: '/profile-setup',
  selectGroup: '/select-group',
  home: '/home',
  predictions: '/predictions',
  leaderboard: '/leaderboard',
  rules: '/rules',
  groupAdmin: '/group-admin',
  superAdmin: '/super-admin',
} as const;

export type RoutePath = typeof routePaths[keyof typeof routePaths];

export const shellRoutePaths = [
  routePaths.home,
  routePaths.selectGroup,
  routePaths.predictions,
  routePaths.leaderboard,
  routePaths.rules,
  routePaths.groupAdmin,
  routePaths.superAdmin,
] satisfies RoutePath[];

export const isShellRoutePath = (pathname: string): boolean => {
  return shellRoutePaths.some((routePath) => routePath === pathname);
};
