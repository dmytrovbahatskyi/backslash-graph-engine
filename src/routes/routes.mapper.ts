import { Node } from '../types/graph';

export interface GraphResponse {
  nodes: Node[];
  edges: { id: string; source: string; target: string }[];
}

export function mapRoutesToGraph(routes: Node[][]): GraphResponse {
  const uniqueNodes = new Map<string, Node>();
  const uniqueEdges = new Set<string>();
  const edges: { id: string; source: string; target: string }[] = [];

  for (const route of routes) {
    for (let i = 0; i < route.length; i++) {
      const currentNode = route[i];

      if (!uniqueNodes.has(currentNode.name)) {
        uniqueNodes.set(currentNode.name, currentNode);
      }

      if (i < route.length - 1) {
        const nextNode = route[i + 1];
        const edgeId = `${currentNode.name}->${nextNode.name}`;

        if (!uniqueEdges.has(edgeId)) {
          uniqueEdges.add(edgeId);
          edges.push({ id: edgeId, source: currentNode.name, target: nextNode.name });
        }
      }
    }
  }

  return { nodes: Array.from(uniqueNodes.values()), edges };
}
