import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { UnitImageResponseDto } from '../dto/unit-image-response.dto';

@Injectable()
export class ReorderUnitImagesUseCase {
  constructor(
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
  ) {}

  async execute(
    unitId: string,
    organizationId: string,
    imageIds: string[],
  ): Promise<UnitImageResponseDto[]> {
    // Get all images for this unit
    const existingImages = await this.imageRepository.findByUnitId(
      unitId,
      organizationId,
    );

    if (existingImages.length === 0) {
      throw new NotFoundException('No images found for this unit');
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

    return updatedImages.map(UnitImageResponseDto.fromDomain);
  }
}
