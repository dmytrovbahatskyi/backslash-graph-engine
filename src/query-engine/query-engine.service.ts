import { Injectable } from '@nestjs/common';
import { GraphService } from '../graph/graph.service';
import { Node } from '../types/graph';
import { Route, RouteFilter } from '../engine/filters';

@Injectable()
export class QueryEngineService {
  constructor(private readonly graphService: GraphService) {}

  findAllRoutes(startNodes: Node[]): Node[][] {
    const allRoutes: Node[][] = [];

    for (const startNode of startNodes) {
      this.dfs(startNode.name, [], new Set<string>(), allRoutes);
    }

    return allRoutes;
  }

  private dfs(
    currentNodeName: string,
    currentRoute: Node[],
    visitedInPath: Set<string>,
    allRoutes: Node[][],
  ): void {
    const node = this.graphService.getNode(currentNodeName);
    if (!node) return;

    if (visitedInPath.has(currentNodeName)) {
      if (currentRoute.length > 0) {
        allRoutes.push([...currentRoute, node]);
      }
      return;
    }

    currentRoute.push(node);
    visitedInPath.add(currentNodeName);

    const neighbors = this.graphService.getNeighbors(currentNodeName);

    if (neighbors.length === 0) {
      allRoutes.push([...currentRoute]);
    } else {
      for (const neighbor of neighbors) {
        this.dfs(neighbor, currentRoute, visitedInPath, allRoutes);
      }
    }

    currentRoute.pop();
    visitedInPath.delete(currentNodeName);
  }

  applyFilters(routes: Route[], filters: RouteFilter[]): Route[] {
    if (filters.length === 0) return routes;
    return routes.filter((route) => filters.every((filter) => filter(route)));
  }
}
