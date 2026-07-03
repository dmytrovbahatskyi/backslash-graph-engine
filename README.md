# Backslash Graph Engine

A high-performance, in-memory graph analysis engine built with NestJS. This service parses microservice topology data, constructs a traversable graph, and exposes a REST API to find and filter execution paths, specifically focusing on reachability, vulnerabilities, and data sinks.

## Quick Start

### Prerequisites

- Node.js (v26+)
- Yarn package manager

### Installation

```bash
yarn install
```

### Running the Application

```bash
# Start in development mode
yarn start:dev
```

Once the application is running, the interactive **Swagger UI** is available at:  
**http://localhost:3000/api/docs**

## Architecture & Algorithmic Approach

This engine is designed to process the complex topology of microservice environments (such as the FudanSELab/train-ticket benchmark) efficiently.

### 1. Data Structures: The Graph Model

Instead of relying on heavy graph databases, the engine builds an **In-Memory Graph** upon initialization.
To ensure optimal performance, the data is indexed into two complementary structures:

- **Hash Map (`Map<string, Node>`)**: Provides `O(1)` time complexity for node lookups by their unique ID/name.
- **Adjacency List (`Map<string, string[]>`)**: Models the directed edges between services. This is vastly more space-efficient (`O(V + E)`) than an adjacency matrix, especially for sparse microservice architectures.

### 2. Traversal Engine: Depth-First Search (DFS)

The core query engine utilizes a recursive **Depth-First Search (DFS)** algorithm with Backtracking to discover all possible execution routes.

- **Global Evaluation**: The algorithm evaluates the entire graph by traversing from _every_ node, ensuring no isolated subgraphs or delayed queues are missed.
- **Cycle Prevention**: Microservices often have circular dependencies (e.g., `A -> B -> A`). The engine uses a dynamic `Set` (`visitedInPath`) to track the current recursion stack. If a cycle is detected, the engine safely halts that branch, explicitly appending the cycle-causing node to the route for accurate vulnerability tracing, preventing `Stack Overflow` without losing contextual data.

### 3. Pure Function Filters

Route filtering is isolated from the traversal logic using a Pipeline of Pure Functions (Predicates). The engine applies a logical `AND` to all active filters provided by the client, ensuring modularity and high testability without side effects.

## REST API Usage

### `GET /api/routes`

Returns a deduplicated graph structure (nodes and edges) containing all execution paths that match the specified query parameters.

**Query Parameters (Optional):**

- `startsWithPublic` (boolean): Only include routes originating from a `publicExposed` service.
- `endsInSink` (boolean): Only include routes terminating at a data sink (e.g., `rds`, `sqs`).
- `hasVulnerability` (boolean): Only include routes that pass through at least one vulnerable service.

**Example Request:**

```bash
curl -X GET "http://localhost:3000/api/routes?endsInSink=true&hasVulnerability=true"
```

**Response Format:**
The API transforms the multidimensional path arrays into a flat, UI-friendly format using `Set` and `Map` deduplication.

```json
{
  "nodes": [
    { "name": "api-gateway", "kind": "service" },
    { "name": "postgres-db", "kind": "rds" }
  ],
  "edges": [{ "id": "api-gateway->postgres-db", "source": "api-gateway", "target": "postgres-db" }]
}
```

## Testing

The core business logic (Graph Service, Query Engine, DFS logic, and Filters) is heavily covered by unit tests, utilizing NestJS Dependency Injection for mocking.

```bash
# Run unit tests
yarn test
```
