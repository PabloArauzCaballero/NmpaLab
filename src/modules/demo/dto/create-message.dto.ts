import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({
    example: 'Hola desde el laboratorio de Nmap',
    minLength: 3,
    maxLength: 120,
  })
  @IsString()
  @Length(3, 120)
  message!: string;
}
