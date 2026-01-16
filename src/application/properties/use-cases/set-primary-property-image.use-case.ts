import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  PropertyImageRepository,
  PROPERTY_IMAGE_REPOSITORY,
} from '@domain/properties/repositories/property-image.repository';
import { PropertyImageResponseDto } from '../dto/property-image-response.dto';

@Injectable()
export class SetPrimaryPropertyImageUseCase {
  constructor(
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
  ) {}

  async execute(
    propertyId: string,
    imageId: string,
    organizationId: string,
  ): Promise<PropertyImageResponseDto> {
    // Find the image
    const image = await this.imageRepository.findById(imageId, organizationId);
    if (!image || image.propertyId !== propertyId) {
      throw new NotFoundException('Image not found');
    }

    // Clear all primary flags for this property
    await this.imageRepository.clearPrimaryFlags(propertyId, organizationId);

    // Mark this image as primary
    const updatedImage = image.markAsPrimary();
    await this.imageRepository.save(updatedImage);

    return PropertyImageResponseDto.fromDomain(updatedImage);
  }
}
