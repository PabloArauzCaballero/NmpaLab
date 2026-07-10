import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateMessageDto } from './dto/create-message.dto';
import { DemoService } from './demo.service';

@ApiTags('demo')
@Controller()
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Get()
  @ApiOkResponse({ description: 'Resumen del laboratorio.' })
  getOverview(): Record<string, unknown> {
    return this.demoService.getOverview();
  }

  @Get('demo/ports')
  @ApiOkResponse({ description: 'Puertos comunes y exposición recomendada.' })
  getPorts(): Array<Record<string, unknown>> {
    return this.demoService.getPorts();
  }

  @Get('security/headers')
  @ApiOkResponse({ description: 'Explica las cabeceras defensivas de Helmet.' })
  getSecurityHeaders(): Record<string, unknown> {
    return this.demoService.getSecurityHeaders();
  }

  @Post('demo/echo')
  @ApiBody({ type: CreateMessageDto })
  @ApiOkResponse({ description: 'Mensaje validado y devuelto.' })
  @ApiBadRequestResponse({
    description: 'El cuerpo no cumple el DTO o contiene campos no permitidos.',
  })
  echo(@Body() dto: CreateMessageDto): Record<string, unknown> {
    return this.demoService.echo(dto);
  }
}
