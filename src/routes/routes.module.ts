import { Module } from '@nestjs/common';
import { RoutesController } from './routes.controller';
import { QueryEngineService } from '../query-engine/query-engine.service';
import { GraphService } from '../graph/graph.service';

@Module({
  controllers: [RoutesController],
  providers: [QueryEngineService, GraphService],
})
export class RoutesModule {}
