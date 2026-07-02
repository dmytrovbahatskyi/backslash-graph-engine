import { ServiceNode, RdsNode, SqsNode } from '../types/graph';
import { startWithPublicFilter, endsInSinkFilter, hasVulnerabilityFilter, Route } from './filters';

describe('Route Filters', () => {
  const publicService: ServiceNode = {
    name: 'public-service',
    kind: 'service',
    publicExposed: true,
    language: 'java',
    path: '/pub',
  };

  const internalService: ServiceNode = {
    name: 'internal-service',
    kind: 'service',
    publicExposed: false,
    language: 'java',
    path: '/int',
  };

  const vulnerableService: ServiceNode = {
    name: 'vulnerable-service',
    kind: 'service',
    publicExposed: false,
    language: 'java',
    path: '/vuln',
    vulnerabilities: [
      { file: 'app.js', severity: 'high', message: 'SQLi', metadata: { cwe: '89' } },
    ],
  };

  const dbSink: RdsNode = {
    name: 'postgres-db',
    kind: 'rds',
    metadata: { cloud: 'aws', engine: 'postgres', version: '14' },
  };

  const queueSink: SqsNode = {
    name: 'prod-sqs',
    kind: 'sqs',
    metadata: { cloud: 'aws' },
  };

  describe('startWithPublicFilter', () => {
    it('returns true when the route starts with a public-exposed service', () => {
      const route: Route = [publicService, internalService];
      expect(startWithPublicFilter(route)).toBe(true);
    });

    it('returns false when the route starts with a non-public service', () => {
      const route: Route = [internalService, publicService];
      expect(startWithPublicFilter(route)).toBe(false);
    });

    it('returns false when the route starts with a non-service node', () => {
      const route: Route = [dbSink, internalService];
      expect(startWithPublicFilter(route)).toBe(false);
    });

    it('returns false for an empty route', () => {
      expect(startWithPublicFilter([])).toBe(false);
    });
  });

  describe('endsInSinkFilter', () => {
    it('returns true when the route ends in an rds sink', () => {
      const route: Route = [publicService, dbSink];
      expect(endsInSinkFilter(route)).toBe(true);
    });

    it('returns true when the route ends in an sqs sink', () => {
      const route: Route = [publicService, queueSink];
      expect(endsInSinkFilter(route)).toBe(true);
    });

    it('returns false when the route ends in a service node', () => {
      const route: Route = [publicService, internalService];
      expect(endsInSinkFilter(route)).toBe(false);
    });

    it('returns false for an empty route', () => {
      expect(endsInSinkFilter([])).toBe(false);
    });
  });

  describe('hasVulnerabilityFilter', () => {
    it('returns true when any node on the route has vulnerabilities', () => {
      const route: Route = [publicService, vulnerableService, dbSink];
      expect(hasVulnerabilityFilter(route)).toBe(true);
    });

    it('returns false when no node on the route has vulnerabilities', () => {
      const route: Route = [publicService, internalService, dbSink];
      expect(hasVulnerabilityFilter(route)).toBe(false);
    });

    it('returns false when a service has an empty vulnerabilities array', () => {
      const route: Route = [{ ...vulnerableService, vulnerabilities: [] }];
      expect(hasVulnerabilityFilter(route)).toBe(false);
    });

    it('returns false for an empty route', () => {
      expect(hasVulnerabilityFilter([])).toBe(false);
    });
  });
});
