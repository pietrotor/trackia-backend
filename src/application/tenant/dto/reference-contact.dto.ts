import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';

export class ReferenceContactDto {
  @ApiProperty({
    description: 'Full name of the reference contact',
    example: 'Juan Perez',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Phone number of the reference contact',
    example: '+591 70000000',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({
    description: 'Address of the reference contact',
    example: 'Av. Siempre Viva 123',
  })
  @IsOptional()
  @IsString()
  address?: string | null;

  @ApiPropertyOptional({
    description: 'Latitude of the reference contact location',
    example: -17.78629,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number | null;

  @ApiPropertyOptional({
    description: 'Longitude of the reference contact location',
    example: -63.18117,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number | null;

  @ApiPropertyOptional({
    description: 'Additional description about the reference contact',
    example: 'Vecino y encargado de llaves',
  })
  @IsOptional()
  @IsString()
  description?: string | null;
}
