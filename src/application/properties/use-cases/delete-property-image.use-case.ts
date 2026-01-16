import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  PropertyImageRepository,
  PROPERTY_IMAGE_REPOSITORY,
} from '@domain/properties/repositories/property-image.repository';
import { S3Service } from '@infrastructure/storage/s3/s3.service';

@Injectable()
export class DeletePropertyImageUseCase {
  constructor(
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
    private readonly s3Service: S3Service,
  ) {}

  async execute(imageId: string, organizationId: string): Promise<void> {
    // Find the image
    const image = await this.imageRepository.findById(imageId, organizationId);
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    // Delete from S3 first
    await this.s3Service.deleteFile(image.key);

    // Delete from database
    await this.imageRepository.delete(imageId, organizationId);

    // If it was primary, mark the first remaining image as primary
    if (image.isPrimary) {
      const remainingImages = await this.imageRepository.findByPropertyId(
        image.propertyId,
        organizationId,
      );

      if (remainingImages.length > 0) {
        const firstImage = remainingImages[0].markAsPrimary();
        await this.imageRepository.save(firstImage);
      }
    }
  }
}
