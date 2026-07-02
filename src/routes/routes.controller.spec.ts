import { Test, TestingModule } from '@nestjs/testing';
import { RoutesController } from './routes.controller';
import { QueryEngineService } from '../query-engine/query-engine.service';
import { GraphService } from '../graph/graph.service';
import { GetRoutesQueryDto } from '../dto/get-routes-query.dto';
import { ServiceNode, RdsNode, Node } from '../types/graph';
import {
  startWithPublicFilter,
  endsInSinkFilter,
  hasVulnerabilityFilter,
} from '../query-engine/filters';

describe('RoutesController', () => {
  let controller: RoutesController;

  const publicNode: ServiceNode = {
    name: 'public-service',
    kind: 'service',
    publicExposed: true,
    language: 'java',
    path: '/pub',
  };

  const dbNode: RdsNode = {
    name: 'postgres-db',
    kind: 'rds',
    metadata: { cloud: 'aws', engine: 'postgres', version: '14' },
  };

  const allNodes: Node[] = [publicNode, dbNode];
  const rawRoutes: Node[][] = [[publicNode, dbNode]];

  const mockGraphService = {
    getAllNodes: jest.fn(() => allNodes),
  };

  const mockQueryEngineService = {
    findAllRoutes: jest.fn(() => rawRoutes),
    applyFilters: jest.fn((routes: Node[][]) => routes),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoutesController],
      providers: [
        { provide: GraphService, useValue: mockGraphService },
        { provide: QueryEngineService, useValue: mockQueryEngineService },
      ],
    }).compile();

    controller = module.get<RoutesController>(RoutesController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('traverses from all nodes and returns a mapped graph response', () => {
    const result = controller.getRoutes({});

    expect(mockGraphService.getAllNodes).toHaveBeenCalledTimes(1);
    expect(mockQueryEngineService.findAllRoutes).toHaveBeenCalledWith(allNodes);
    expect(result.nodes.map((n) => n.name)).toEqual(['public-service', 'postgres-db']);
    expect(result.edges).toEqual([
      { id: 'public-service->postgres-db', source: 'public-service', target: 'postgres-db' },
    ]);
  });

  it('applies no filters when no query flags are set', () => {
    controller.getRoutes({});

    expect(mockQueryEngineService.applyFilters).toHaveBeenCalledWith(rawRoutes, []);
  });

  it('applies only the filters matching the active query flags', () => {
    const query: GetRoutesQueryDto = { endsInSink: true, hasVulnerability: true };

    controller.getRoutes(query);

    expect(mockQueryEngineService.applyFilters).toHaveBeenCalledWith(rawRoutes, [
      endsInSinkFilter,
      hasVulnerabilityFilter,
    ]);
  });

  it('applies all filters when every query flag is set', () => {
    const query: GetRoutesQueryDto = {
      startWithPublic: true,
      endsInSink: true,
      hasVulnerability: true,
    };

    controller.getRoutes(query);

    expect(mockQueryEngineService.applyFilters).toHaveBeenCalledWith(rawRoutes, [
      startWithPublicFilter,
      endsInSinkFilter,
      hasVulnerabilityFilter,
    ]);
  });
});
