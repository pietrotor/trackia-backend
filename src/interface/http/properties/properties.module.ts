import { Module } from '@nestjs/common';

// Controllers
import { PropertiesController } from './properties.controller';

// Use Cases
import { CreatePropertyUseCase } from '@application/properties/use-cases/create-property.use-case';
import { UpdatePropertyUseCase } from '@application/properties/use-cases/update-property.use-case';
import { DeletePropertyUseCase } from '@application/properties/use-cases/delete-property.use-case';
import { GetPropertyUseCase } from '@application/properties/use-cases/get-property.use-case';
import { GetPropertiesUseCase } from '@application/properties/use-cases/get-properties.use-case';
import { UploadPropertyImageUseCase } from '@application/properties/use-cases/upload-property-image.use-case';
import { DeletePropertyImageUseCase } from '@application/properties/use-cases/delete-property-image.use-case';
import { SetPrimaryPropertyImageUseCase } from '@application/properties/use-cases/set-primary-property-image.use-case';
import { ReorderPropertyImagesUseCase } from '@application/properties/use-cases/reorder-property-images.use-case';

// Domain
import { PROPERTY_REPOSITORY } from '@domain/properties/repositories/property.repository';
import { PROPERTY_IMAGE_REPOSITORY } from '@domain/properties/repositories/property-image.repository';

// Infrastructure
import { DrizzleModule } from '@infrastructure/persistence/drizzle/drizzle.module';
import { DrizzlePropertyRepository } from '@infrastructure/persistence/repositories/property.repository.impl';
import { DrizzlePropertyImageRepository } from '@infrastructure/persistence/repositories/property-image.repository.impl';
import { S3Module } from '@infrastructure/storage/s3/s3.module';

// Auth
import { UsersModule } from '../users/users.module';

@Module({
  imports: [DrizzleModule, UsersModule, S3Module],
  controllers: [PropertiesController],
  providers: [
    // Use Cases
    CreatePropertyUseCase,
    UpdatePropertyUseCase,
    DeletePropertyUseCase,
    GetPropertyUseCase,
    GetPropertiesUseCase,
    UploadPropertyImageUseCase,
    DeletePropertyImageUseCase,
    SetPrimaryPropertyImageUseCase,
    ReorderPropertyImagesUseCase,

    // Repositories
    {
      provide: PROPERTY_REPOSITORY,
      useClass: DrizzlePropertyRepository,
    },
    {
      provide: PROPERTY_IMAGE_REPOSITORY,
      useClass: DrizzlePropertyImageRepository,
    },
  ],
  exports: [PROPERTY_REPOSITORY, PROPERTY_IMAGE_REPOSITORY],
})
export class PropertiesModule {}
