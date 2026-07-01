import { Test, TestingModule } from '@nestjs/testing';
import { GraphService } from './graph.service';
import * as fs from 'fs/promises';

jest.mock('fs/promises');

describe('GraphService', () => {
  let service: GraphService;

  const mockGraphData = {
    nodes: [
      {
        name: 'service-A',
        kind: 'service',
        publicExposed: true,
      },
      {
        name: 'service-B',
        kind: 'service',
        publicExposed: false,
      },
    ],
    edges: [
      {
        from: 'service-A',
        to: 'service-B',
      },
    ],
  };

  beforeEach(async () => {
    (fs.readFile as jest.Mock).mockResolvedValue(JSON.stringify(mockGraphData));

    const module: TestingModule = await Test.createTestingModule({
      providers: [GraphService],
    }).compile();

    service = module.get<GraphService>(GraphService);

    await service.onModuleInit();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should load nodes and provide O(1) access', () => {
    const allNodes = service.getAllNodes();
    expect(allNodes).toHaveLength(2);

    const nodeA = service.getNode('service-A');
    expect(nodeA).toBeDefined();

    if (nodeA?.kind === 'service') {
      expect(nodeA?.publicExposed).toBe(true);
    }
  });

  it('should build adjacency list correctly', () => {
    const neighborsA = service.getNeighbors('service-A');
    expect(neighborsA).toContain('service-B');
  });

  it('should return empty array for node without outgoing edges', () => {
    const neighborsB = service.getNeighbors('service-B');
    expect(neighborsB).toEqual([]);

    const unknownNeighbors = service.getNeighbors('unknown-service');
    expect(unknownNeighbors).toEqual([]);
  });
});
