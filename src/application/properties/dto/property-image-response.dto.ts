import { ApiProperty } from '@nestjs/swagger';
import { PropertyImage } from '@domain/properties/entities/property-image.entity';

export class PropertyImageResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  propertyId: string;

  @ApiProperty({
    example:
      'https://domu-images.s3.us-east-1.amazonaws.com/org-id/properties/prop-id/img-id.jpg',
  })
  url: string;

  @ApiProperty({ example: 'house-front.jpg' })
  filename: string;

  @ApiProperty({ example: 'image/jpeg' })
  mimeType: string;

  @ApiProperty({ example: 1024000 })
  sizeBytes: number;

  @ApiProperty({ example: 1920, nullable: true })
  width: number | null;

  @ApiProperty({ example: 1080, nullable: true })
  height: number | null;

  @ApiProperty({ example: 0 })
  displayOrder: number;

  @ApiProperty({ example: true })
  isPrimary: boolean;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: Date;

  static fromDomain(image: PropertyImage): PropertyImageResponseDto {
    const dto = new PropertyImageResponseDto();
    dto.id = image.id;
    dto.propertyId = image.propertyId;
    dto.url = image.url;
    dto.filename = image.filename;
    dto.mimeType = image.mimeType;
    dto.sizeBytes = image.sizeBytes;
    dto.width = image.width;
    dto.height = image.height;
    dto.displayOrder = image.displayOrder;
    dto.isPrimary = image.isPrimary;
    dto.createdAt = image.createdAt;
    dto.updatedAt = image.updatedAt;
    return dto;
  }
}
