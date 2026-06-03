export const routePaths = {
  landing: '/',
  profileSetup: '/profile-setup',
  selectGroup: '/select-group',
  groups: '/groups',
  sigmabitGroup: '/groups/sigmabit',
  sigmabitGroupAdmin: '/groups/sigmabit/admin',
  sigmabitGroupMessages: '/groups/sigmabit/messages',
  home: '/home',
  predictions: '/predictions',
  leaderboard: '/leaderboard',
  rules: '/rules',
  disclaimer: '/disclaimer',
  groupAdmin: '/group-admin',
  superAdmin: '/super-admin',
} as const;

export type RoutePath = typeof routePaths[keyof typeof routePaths];

export const shellRoutePaths = [
  routePaths.home,
  routePaths.selectGroup,
  routePaths.groups,
  routePaths.sigmabitGroup,
  routePaths.sigmabitGroupAdmin,
  routePaths.sigmabitGroupMessages,
  routePaths.predictions,
  routePaths.leaderboard,
  routePaths.rules,
  routePaths.groupAdmin,
  routePaths.superAdmin,
] satisfies RoutePath[];

export const isShellRoutePath = (pathname: string): boolean => {
  return shellRoutePaths.some((routePath) => routePath === pathname);
};
