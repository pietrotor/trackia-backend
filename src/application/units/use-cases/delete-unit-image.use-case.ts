import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { S3Service } from '@infrastructure/storage/s3/s3.service';

@Injectable()
export class DeleteUnitImageUseCase {
  constructor(
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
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
      const remainingImages = await this.imageRepository.findByUnitId(
        image.unitId,
        organizationId,
      );

      if (remainingImages.length > 0) {
        const firstImage = remainingImages[0].markAsPrimary();
        await this.imageRepository.save(firstImage);
      }
    }
  }
}
