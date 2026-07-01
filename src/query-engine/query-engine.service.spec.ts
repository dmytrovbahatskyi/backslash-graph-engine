import { Test, TestingModule } from '@nestjs/testing';
import { QueryEngineService } from './query-engine.service';
import { GraphService } from '../graph/graph.service';
import { Node, ServiceNode, RdsNode } from '../types/graph';
import { startWithPublicFilter, endsInSinkFilter, RouteFilter } from '../engine/filters';

describe('QueryEngineService', () => {
  let service: QueryEngineService;

  const publicNode: ServiceNode = {
    name: 'public-service',
    kind: 'service',
    publicExposed: true,
    language: 'java',
    path: '/pub',
  };

  const internalNode: ServiceNode = {
    name: 'internal-service',
    kind: 'service',
    publicExposed: false,
    language: 'java',
    path: '/int',
    vulnerabilities: [
      {
        file: 'app.js',
        severity: 'high',
        message: 'SQLi',
        metadata: { cwe: '89' },
      },
    ],
  };

  const dbNode: RdsNode = {
    name: 'postgres-db',
    kind: 'rds',
    metadata: {
      cloud: 'aws',
      engine: 'postgres',
      version: '14',
    },
  };

  const mockGraphService = {
    getNode: jest.fn((name: string) => {
      if (name === 'public-service') return publicNode;
      if (name === 'internal-service') return internalNode;
      if (name === 'postgres-db') return dbNode;
      return undefined;
    }),
    getNeighbors: jest.fn((name: string) => {
      if (name === 'public-service') return ['internal-service'];
      if (name === 'internal-service') return ['postgres-db', 'public-service']; // cycle
      return [];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QueryEngineService, { provide: GraphService, useValue: mockGraphService }],
    }).compile();

    service = module.get<QueryEngineService>(QueryEngineService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('DFS Traversal Engine', () => {
    it('should find all routes and protect against cycles', () => {
      const routes = service.findAllRoutes([publicNode]);

      expect(routes).toHaveLength(2);

      const routeToDb = routes.find((r) => r[r.length - 1].name === 'postgres-db');
      expect(routeToDb).toBeDefined();
      expect(routeToDb?.map((n) => n.name)).toEqual([
        'public-service',
        'internal-service',
        'postgres-db',
      ]);

      const routeToCycle = routes.find((r) => r[r.length - 1].name === 'public-service');
      expect(routeToCycle).toBeDefined();
      expect(routeToCycle?.map((n) => n.name)).toEqual([
        'public-service',
        'internal-service',
        'public-service',
      ]);
    });
  });

  describe('Filter Engine', () => {
    it('should correctly apply logical AND for all provided filters', () => {
      const route1: Node[] = [publicNode, internalNode, dbNode];
      const route2: Node[] = [internalNode, dbNode];
      const route3: Node[] = [publicNode, internalNode];

      const allRoutes = [route1, route2, route3];
      const activeFilters: RouteFilter[] = [startWithPublicFilter, endsInSinkFilter];

      const result = service.applyFilters(allRoutes, activeFilters);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(route1);
    });

    it('should return all routes if no filters are provided', () => {
      const allRoutes = [[publicNode], [internalNode]];
      const result = service.applyFilters(allRoutes, []);
      expect(result).toHaveLength(2);
    });
  });
});
