import { getAvailableGroupById } from '../services/groupService';
import { routePaths } from './routePaths';

export type GroupRouteId = 'sigmabit' | 'gnivei-hadaat';

export const DEFAULT_GROUP_ROUTE_ID: GroupRouteId = 'sigmabit';

export const getCurrentGroupIdFromPath = (pathname: string): GroupRouteId => {
  if (pathname.startsWith(routePaths.gniveiHadaatGroup)) return 'gnivei-hadaat';
  if (pathname.startsWith(routePaths.sigmabitGroup)) return 'sigmabit';
  return DEFAULT_GROUP_ROUTE_ID;
};

export const getGroupRoutes = (groupId: GroupRouteId) => {
  if (groupId === 'gnivei-hadaat') {
    return {
      overview: routePaths.gniveiHadaatGroup,
      predictions: routePaths.gniveiHadaatGroupPredictions,
      leaderboard: routePaths.gniveiHadaatGroupLeaderboard,
      messages: routePaths.gniveiHadaatGroupMessages,
      rules: routePaths.gniveiHadaatGroupRules,
      admin: routePaths.gniveiHadaatGroupAdmin,
    };
  }

  return {
    overview: routePaths.sigmabitGroup,
    predictions: routePaths.sigmabitGroupPredictions,
    leaderboard: routePaths.sigmabitGroupLeaderboard,
    messages: routePaths.sigmabitGroupMessages,
    rules: routePaths.sigmabitGroupRules,
    admin: routePaths.sigmabitGroupAdmin,
  };
};

export const getGroupLabel = (groupId: GroupRouteId): string => (
  getAvailableGroupById(groupId)?.name || groupId
);
