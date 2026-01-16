import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  PropertyImageRepository,
  PROPERTY_IMAGE_REPOSITORY,
} from '@domain/properties/repositories/property-image.repository';
import { PropertyImageResponseDto } from '../dto/property-image-response.dto';

@Injectable()
export class ReorderPropertyImagesUseCase {
  constructor(
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
  ) {}

  async execute(
    propertyId: string,
    organizationId: string,
    imageIds: string[],
  ): Promise<PropertyImageResponseDto[]> {
    // Get all images for this property
    const existingImages = await this.imageRepository.findByPropertyId(
      propertyId,
      organizationId,
    );

    if (existingImages.length === 0) {
      throw new NotFoundException('No images found for this property');
    }

    // Validate that all provided IDs exist
    const existingIds = new Set(existingImages.map((img) => img.id));
    const invalidIds = imageIds.filter((id) => !existingIds.has(id));

    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid image IDs: ${invalidIds.join(', ')}`,
      );
    }

    // Update display order for each image
    const updatedImages = imageIds.map((id, index) => {
      const image = existingImages.find((img) => img.id === id);
      return image!.updateDisplayOrder(index);
    });

    // Save all updates
    await this.imageRepository.updateMany(updatedImages);

    return updatedImages.map(PropertyImageResponseDto.fromDomain);
  }
}
