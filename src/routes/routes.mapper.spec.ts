import { ServiceNode, RdsNode } from '../types/graph';
import { mapRoutesToGraph } from './routes.mapper';

describe('mapRoutesToGraph', () => {
  const serviceA: ServiceNode = {
    name: 'service-a',
    kind: 'service',
    publicExposed: true,
    language: 'java',
    path: '/a',
  };

  const serviceB: ServiceNode = {
    name: 'service-b',
    kind: 'service',
    publicExposed: false,
    language: 'java',
    path: '/b',
  };

  const dbSink: RdsNode = {
    name: 'postgres-db',
    kind: 'rds',
    metadata: { cloud: 'aws', engine: 'postgres', version: '14' },
  };

  it('returns empty nodes and edges for an empty route list', () => {
    expect(mapRoutesToGraph([])).toEqual({ nodes: [], edges: [] });
  });

  it('maps a single route into nodes and sequential edges', () => {
    const result = mapRoutesToGraph([[serviceA, serviceB, dbSink]]);

    expect(result.nodes).toEqual([serviceA, serviceB, dbSink]);
    expect(result.edges).toEqual([
      { id: 'service-a->service-b', source: 'service-a', target: 'service-b' },
      { id: 'service-b->postgres-db', source: 'service-b', target: 'postgres-db' },
    ]);
  });

  it('produces no edges for a single-node route', () => {
    const result = mapRoutesToGraph([[serviceA]]);

    expect(result.nodes).toEqual([serviceA]);
    expect(result.edges).toEqual([]);
  });

  it('deduplicates nodes shared across multiple routes', () => {
    const result = mapRoutesToGraph([
      [serviceA, serviceB],
      [serviceA, dbSink],
    ]);

    expect(result.nodes).toHaveLength(3);
    expect(result.nodes.map((n) => n.name)).toEqual(['service-a', 'service-b', 'postgres-db']);
  });

  it('deduplicates repeated edges across routes', () => {
    const result = mapRoutesToGraph([
      [serviceA, serviceB],
      [serviceA, serviceB, dbSink],
    ]);

    const edgeIds = result.edges.map((e) => e.id);
    expect(edgeIds).toEqual(['service-a->service-b', 'service-b->postgres-db']);
    expect(new Set(edgeIds).size).toBe(edgeIds.length);
  });
});
