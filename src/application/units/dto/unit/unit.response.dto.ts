import {
  Unit,
  UnitType,
  UnitStatus,
} from '@domain/units/entities/unit.entity';
import { UnitFeatures } from '@domain/units/value-objects/unit-features.vo';
import { UnitImageResponseDto } from '../unit-image-response.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UnitResponseDto {
  @ApiProperty({
    description: 'Unit unique identifier',
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  id: string;

  @ApiProperty({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614170000',
  })
  organizationId: string;

  @ApiProperty({
    description: 'Property ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  propertyId: string;

  @ApiProperty({
    description: 'Unit name or number',
    example: 'Apartment 101',
  })
  name: string;

  @ApiProperty({
    description: 'Detailed description of the unit',
    example: 'Spacious 2-bedroom apartment',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Floor number or identifier',
    example: '1',
    nullable: true,
  })
  floor: string | null;

  @ApiProperty({
    description: 'Type of unit',
    enum: UnitType,
    example: UnitType.RESIDENTIAL,
  })
  type: UnitType;

  @ApiProperty({
    description: 'Current status of the unit',
    enum: UnitStatus,
    example: UnitStatus.AVAILABLE,
  })
  currentStatus: UnitStatus;

  @ApiProperty({
    description: 'Monthly rent price',
    example: 1500,
  })
  rentPrice: number;

  @ApiProperty({
    description: 'Currency code for rent price',
    example: 'USD',
  })
  rentCurrency: string;

  @ApiProperty({
    description: 'Total area in square meters',
    example: 85.5,
  })
  totalArea: number;

  @ApiProperty({
    description: 'Number of bedrooms',
    example: 2,
    nullable: true,
  })
  bedrooms: number | null;

  @ApiProperty({
    description: 'Number of bathrooms',
    example: 2,
    nullable: true,
  })
  bathrooms: number | null;

  @ApiProperty({
    description: 'Additional features and amenities',
    example: {
      furnished: true,
      petsAllowed: false,
      parkingSpaces: 1,
      hasBalcony: true,
    },
  })
  features: UnitFeatures;

  @ApiProperty({
    description: 'Whether the unit is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-12-20T10:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-12-20T10:00:00Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Unit images',
    type: [UnitImageResponseDto],
    example: [
      {
        id: 'img-uuid-1',
        unitId: '123e4567-e89b-12d3-a456-426614175000',
        url: 'https://domu-images.s3.us-east-1.amazonaws.com/org/units/unit/img1.jpg',
        filename: 'living-room.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1024000,
        width: 1920,
        height: 1080,
        displayOrder: 0,
        isPrimary: true,
        createdAt: '2025-12-20T10:00:00Z',
        updatedAt: '2025-12-20T10:00:00Z',
      },
    ],
  })
  images: UnitImageResponseDto[];

  static fromDomain(unit: Unit): UnitResponseDto {
    return {
      id: unit.id,
      organizationId: unit.organizationId,
      propertyId: unit.propertyId,
      name: unit.name,
      description: unit.description,
      floor: unit.floor,
      type: unit.type,
      currentStatus: unit.currentStatus,
      rentPrice: unit.rentPrice,
      rentCurrency: unit.rentCurrency,
      totalArea: unit.totalArea,
      bedrooms: unit.bedrooms,
      bathrooms: unit.bathrooms,
      features: unit.features,
      isActive: unit.isActive,
      createdAt: unit.createdAt!,
      updatedAt: unit.updatedAt!,
      images: unit.images.map(UnitImageResponseDto.fromDomain),
    };
  }
}
