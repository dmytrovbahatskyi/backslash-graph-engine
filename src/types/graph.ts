export interface VulnerabilityMetadata {
  cwe: string;
}

export interface Vulnerability {
  file: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metadata: VulnerabilityMetadata;
}

export interface ServiceNode {
  name: string;
  kind: 'service';
  language: string;
  path: string;
  publicExposed: boolean;
  vulnerabilities?: Vulnerability[];
}

export interface RdsMetadata {
  cloud: string;
  engine: string;
  version: string;
}

export interface RdsNode {
  name: string;
  kind: 'rds';
  metadata: RdsMetadata;
}

export interface SqsMetadata {
  cloud: string;
}

export interface SqsNode {
  name: string;
  kind: 'sqs';
  metadata: SqsMetadata;
}

export type Node = ServiceNode | RdsNode | SqsNode;

export interface Edge {
  from: string;
  to: string | string[];
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}
