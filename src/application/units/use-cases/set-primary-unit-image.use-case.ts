import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { UnitImageResponseDto } from '../dto/unit-image-response.dto';

@Injectable()
export class SetPrimaryUnitImageUseCase {
  constructor(
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
  ) {}

  async execute(
    unitId: string,
    imageId: string,
    organizationId: string,
  ): Promise<UnitImageResponseDto> {
    // Find the image
    const image = await this.imageRepository.findById(imageId, organizationId);
    if (!image || image.unitId !== unitId) {
      throw new NotFoundException('Image not found');
    }

    // Clear all primary flags for this unit
    await this.imageRepository.clearPrimaryFlags(unitId, organizationId);

    // Mark this image as primary
    const updatedImage = image.markAsPrimary();
    await this.imageRepository.save(updatedImage);

    return UnitImageResponseDto.fromDomain(updatedImage);
  }
}
