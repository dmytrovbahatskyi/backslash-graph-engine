import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { Graph, Node } from '../types/graph';

@Injectable()
export class GraphService implements OnModuleInit {
  private readonly logger = new Logger(GraphService.name);

  private readonly nodesMap = new Map<string, Node>();
  private readonly adjacencyList = new Map<string, string[]>();

  async onModuleInit(): Promise<void> {
    await this.loadGraph();
  }

  private async loadGraph(): Promise<void> {
    try {
      const filePath = path.join(process.cwd(), 'data', 'train-ticket-be.json');
      const fileContent = await fs.readFile(filePath, 'utf-8');
      const rawData = JSON.parse(fileContent) as Graph;

      this.buildDataStructures(rawData);

      this.logger.log(`Graph loaded successfully! Nodes: ${this.nodesMap.size}`);
    } catch (error) {
      this.logger.error('Failed to load graph data', error);
      throw error;
    }
  }

  protected buildDataStructures(graph: Graph): void {
    for (const node of graph.nodes) {
      this.nodesMap.set(node.name, node);
      this.adjacencyList.set(node.name, []);
    }

    if (graph.edges) {
      for (const edge of graph.edges) {
        const targets = Array.isArray(edge.to) ? edge.to : [edge.to];
        const currentNeighbors = this.adjacencyList.get(edge.from) || [];
        this.adjacencyList.set(edge.from, [...currentNeighbors, ...targets]);
      }
    }
  }

  getNode(name: string): Node | undefined {
    return this.nodesMap.get(name);
  }

  getNeighbors(name: string): string[] {
    return this.adjacencyList.get(name) || [];
  }

  getAllNodes(): Node[] {
    return Array.from(this.nodesMap.values());
  }
}
