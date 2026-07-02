import { Node } from '../types/graph';

export type Route = Node[];
export type RouteFilter = (route: Node[]) => boolean;

export const startWithPublicFilter: RouteFilter = (route: Node[]): boolean => {
  if (route.length === 0) return false;
  const startNode = route[0];
  return startNode.kind === 'service' && startNode.publicExposed;
};

export const endsInSinkFilter: RouteFilter = (route: Node[]): boolean => {
  if (route.length === 0) return false;
  const endNode = route[route.length - 1];
  return endNode.kind === 'rds' || endNode.kind === 'sqs';
};

export const hasVulnerabilityFilter: RouteFilter = (route: Node[]): boolean => {
  return route.some(
    (node) => node.kind === 'service' && node.vulnerabilities && node.vulnerabilities.length > 0,
  );
};
