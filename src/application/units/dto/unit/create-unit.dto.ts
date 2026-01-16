import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsNotEmpty,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UnitType } from '@domain/units/entities/unit.entity';
import { UnitFeatures } from '@domain/units/value-objects/unit-features.vo';

export class CreateUnitDto {
  @ApiProperty({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614170000',
  })
  @IsString()
  @IsNotEmpty()
  organizationId: string;

  @ApiProperty({
    description: 'Property ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  propertyId: string;

  @ApiProperty({
    description: 'Unit name or number',
    example: 'Apartment 101',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the unit',
    example: 'Spacious 2-bedroom apartment with modern amenities',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Floor number or identifier',
    example: '1',
  })
  @IsString()
  @IsOptional()
  floor?: string;

  @ApiProperty({
    description: 'Type of unit',
    enum: UnitType,
    example: UnitType.RESIDENTIAL,
  })
  @IsEnum(UnitType)
  type: UnitType;

  @ApiProperty({
    description: 'Monthly rent price',
    example: 1500,
  })
  @IsNumber()
  rentPrice: number;

  @ApiPropertyOptional({
    description: 'Currency code for rent price',
    example: 'USD',
    default: 'USD',
  })
  @IsString()
  @IsOptional()
  rentCurrency?: string;

  @ApiProperty({
    description: 'Total area in square meters',
    example: 85.5,
  })
  @IsNumber()
  totalArea: number;

  @ApiPropertyOptional({
    description: 'Number of bedrooms',
    example: 2,
  })
  @IsNumber()
  @IsOptional()
  bedrooms?: number;

  @ApiPropertyOptional({
    description: 'Number of bathrooms',
    example: 2,
  })
  @IsNumber()
  @IsOptional()
  bathrooms?: number;

  @ApiPropertyOptional({
    description: 'Additional features and amenities',
    example: {
      furnished: true,
      petsAllowed: false,
      parkingSpaces: 1,
      hasBalcony: true,
    },
  })
  @IsObject()
  @IsOptional()
  features?: UnitFeatures;
}
