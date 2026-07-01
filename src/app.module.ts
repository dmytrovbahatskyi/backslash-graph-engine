import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GraphService } from './graph/graph.service';
import { QueryEngineService } from './query-engine/query-engine.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, GraphService, QueryEngineService],
})
export class AppModule {}
