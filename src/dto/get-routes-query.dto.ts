import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetRoutesQueryDto {
  @ApiPropertyOptional({
    description: 'Filter routes that start with a public node',
    type: Boolean,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  startWithPublic?: boolean;

  @ApiPropertyOptional({
    description: 'Filter routes that end in a sink node',
    type: Boolean,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  endsInSink?: boolean;

  @ApiPropertyOptional({
    description: 'Filter routes that contain a vulnerable node',
    type: Boolean,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  hasVulnerability?: boolean;
}
