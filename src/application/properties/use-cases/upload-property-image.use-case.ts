import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  PropertyRepository,
  PROPERTY_REPOSITORY,
} from '@domain/properties/repositories/property.repository';
import {
  PropertyImageRepository,
  PROPERTY_IMAGE_REPOSITORY,
} from '@domain/properties/repositories/property-image.repository';
import { PropertyImage } from '@domain/properties/entities/property-image.entity';
import { PropertyImageResponseDto } from '../dto/property-image-response.dto';
import { S3Service } from '@infrastructure/storage/s3/s3.service';

@Injectable()
export class UploadPropertyImageUseCase {
  private readonly MAX_IMAGES = 20;
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private readonly ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ];

  constructor(
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly imageRepository: PropertyImageRepository,
    private readonly s3Service: S3Service,
  ) {}

  async execute(
    propertyId: string,
    organizationId: string,
    userId: string,
    file: Express.Multer.File,
    isPrimary: boolean = false,
  ): Promise<PropertyImageResponseDto> {
    // Verify property exists and belongs to organization
    const property = await this.propertyRepository.findById(
      propertyId,
      organizationId,
    );
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    // Validate file
    this.validateFile(file);

    // Check image limit
    const currentCount = await this.imageRepository.countByPropertyId(
      propertyId,
      organizationId,
    );
    if (currentCount >= this.MAX_IMAGES) {
      throw new BadRequestException(
        `Maximum ${this.MAX_IMAGES} images per property`,
      );
    }

    // Upload to S3
    const key = this.s3Service.generateKey(
      organizationId,
      'property',
      propertyId,
      file.originalname,
    );
    const url = await this.s3Service.uploadFile(file.buffer, key);

    // If this should be primary, clear other primary flags
    if (isPrimary) {
      await this.imageRepository.clearPrimaryFlags(propertyId, organizationId);
    }

    // Create image entity
    const image = new PropertyImage({
      id: crypto.randomUUID(),
      propertyId,
      organizationId,
      url,
      key,
      filename: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      width: null, // Could be extracted with sharp if needed
      height: null,
      displayOrder: currentCount,
      isPrimary,
      uploadedBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.imageRepository.save(image);

    return PropertyImageResponseDto.fromDomain(image);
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
