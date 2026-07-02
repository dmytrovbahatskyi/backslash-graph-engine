import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { QueryEngineService } from '../query-engine/query-engine.service';
import { GraphService } from '../graph/graph.service';
import { GetRoutesQueryDto } from '../dto/get-routes-query.dto';
import { mapRoutesToGraph } from './routes.mapper';
import type { GraphResponse } from './routes.mapper';
import {
  startWithPublicFilter,
  endsInSinkFilter,
  hasVulnerabilityFilter,
  RouteFilter,
} from '../query-engine/filters';

@ApiTags('Graph Routes')
@Controller('api/routes')
export class RoutesController {
  constructor(
    private readonly queryEngineService: QueryEngineService,
    private readonly graphService: GraphService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get execution paths through the microservice architecture',
    description:
      'Analyze the graph topology and returns routes based on the provider security reachability filters.',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns a deduplicated graph structure (nodes and edges) ready for UI rendering.',
  })
  getRoutes(@Query() query: GetRoutesQueryDto): GraphResponse {
    const startNodes = this.graphService.getAllNodes();

    const rawRoutes = this.queryEngineService.findAllRoutes(startNodes);

    const activeFilters: RouteFilter[] = [];
    if (query.startWithPublic) activeFilters.push(startWithPublicFilter);
    if (query.endsInSink) activeFilters.push(endsInSinkFilter);
    if (query.hasVulnerability) activeFilters.push(hasVulnerabilityFilter);

    const filteredRoutes = this.queryEngineService.applyFilters(rawRoutes, activeFilters);

    return mapRoutesToGraph(filteredRoutes);
  }
}
