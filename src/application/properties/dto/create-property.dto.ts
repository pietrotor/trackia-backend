import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PropertyType } from '@domain/properties/value-objects/type.vo';

export class CreatePropertyDto {
  @ApiProperty({
    description: 'Property name',
    example: 'Trump Towers',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  name: string;

  @ApiProperty({
    description: 'Property description',
    example: 'This is the Trump Tower',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  description: string;

  @ApiProperty({
    description: 'Property city',
    example: 'Buenos Aires',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  city: string;

  @ApiProperty({
    description: 'Property country',
    example: 'Argentina',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  country: string;

  @ApiProperty({
    description: 'Property address',
    example: 'Av. Principal',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  address: string;

  @ApiProperty({
    description: 'Property latitude',
    example: '-17.516589',
  })
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Property longitude',
    example: '-6.81938',
  })
  @IsNumber()
  longitude: number;

  @ApiProperty({
    description: 'Property type',
    example: 'RESIDENTIAL_BUILDING',
  })
  @IsNumber()
  @IsEnum(PropertyType)
  type: PropertyType;

  @ApiProperty({
    description: 'Property active status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive: boolean;
}
