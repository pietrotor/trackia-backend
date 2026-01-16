import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { UnitImage } from '@domain/units/entities/unit-image.entity';
import { UnitImageResponseDto } from '../dto/unit-image-response.dto';
import { S3Service } from '@infrastructure/storage/s3/s3.service';

@Injectable()
export class UploadUnitImageUseCase {
  private readonly MAX_IMAGES = 20;
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  constructor(
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly imageRepository: UnitImageRepository,
    private readonly s3Service: S3Service,
  ) {}

  async execute(
    unitId: string,
    organizationId: string,
    userId: string,
    file: Express.Multer.File,
    isPrimary: boolean = false,
  ): Promise<UnitImageResponseDto> {
    // Verify unit exists and belongs to organization
    const unit = await this.unitRepository.findById(unitId, organizationId);
    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    // Validate file
    this.validateFile(file);

    // Check image limit
    const currentCount = await this.imageRepository.countByUnitId(
      unitId,
      organizationId,
    );
    if (currentCount >= this.MAX_IMAGES) {
      throw new BadRequestException(
        `Maximum ${this.MAX_IMAGES} images per unit`,
      );
    }

    // Upload to S3
    const key = this.s3Service.generateKey(
      organizationId,
      'unit',
      unitId,
      file.originalname,
    );
    const url = await this.s3Service.uploadFile(file.buffer, key);

    // If this should be primary, clear other primary flags
    if (isPrimary) {
      await this.imageRepository.clearPrimaryFlags(unitId, organizationId);
    }

    // Create image entity
    const image = new UnitImage({
      id: crypto.randomUUID(),
      unitId,
      organizationId,
      url,
      key,
      filename: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      width: null,
      height: null,
      displayOrder: currentCount,
      isPrimary,
      uploadedBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.imageRepository.save(image);

    return UnitImageResponseDto.fromDomain(image);
  }

  private validateFile(file: Express.Multer.File): void {
    if (!this.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only JPG, PNG, and WebP are allowed.',
      );
    }

    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException('File size exceeds 10MB limit.');
    }
  }
}
