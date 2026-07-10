import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { InfrastructureService } from './infrastructure.service';

@ApiTags('infrastructure')
@Controller('infrastructure')
export class InfrastructureController {
  constructor(private readonly infrastructureService: InfrastructureService) {}

  @Get('status')
  @ApiOkResponse({
    description:
      'Comprueba si NestJS puede comunicarse con PostgreSQL y Redis dentro de la red privada.',
  })
  getStatus(): Promise<Record<string, unknown>> {
    return this.infrastructureService.getStatus();
  }
}
