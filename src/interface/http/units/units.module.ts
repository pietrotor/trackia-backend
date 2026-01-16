import { Module } from '@nestjs/common';

// Controllers
import { UnitsController } from './units.controller';

// Use Cases
import { CreateUnitUseCase } from '@application/units/use-cases/create-unit.use-case';
import { GetUnitByIdUseCase } from '@application/units/use-cases/get-unit-by-id.use-case';
import { ListPropertyUnitsUseCase } from '@application/units/use-cases/list-property-units.use-case';
import { UpdateUnitUseCase } from '@application/units/use-cases/update-unit.use-case';
import { DeleteUnitUseCase } from '@application/units/use-cases/delete-unit.use-case';
import { ChangeUnitStatusUseCase } from '@application/units/use-cases/change-unit-status.use-case';
import { GetUnitStatusHistoryUseCase } from '@application/units/use-cases/get-unit-status-history.use-case';
import { UploadUnitImageUseCase } from '@application/units/use-cases/upload-unit-image.use-case';
import { DeleteUnitImageUseCase } from '@application/units/use-cases/delete-unit-image.use-case';
import { SetPrimaryUnitImageUseCase } from '@application/units/use-cases/set-primary-unit-image.use-case';
import { ReorderUnitImagesUseCase } from '@application/units/use-cases/reorder-unit-images.use-case';

// Domain
import { UNIT_REPOSITORY } from '@domain/units/repositories/unit.repository';
import { UNIT_STATUS_HISTORY_REPOSITORY } from '@domain/units/repositories/unit-status-history.repository';
import { UNIT_IMAGE_REPOSITORY } from '@domain/units/repositories/unit-image.repository';

// Infrastructure
import { DrizzleModule } from '@infrastructure/persistence/drizzle/drizzle.module';
import { DrizzleUnitRepository } from '@infrastructure/persistence/repositories/unit.repository.impl';
import { DrizzleUnitStatusHistoryRepository } from '@infrastructure/persistence/repositories/unit-status-history.repository.impl';
import { DrizzleUnitImageRepository } from '@infrastructure/persistence/repositories/unit-image.repository.impl';
import { S3Module } from '@infrastructure/storage/s3/s3.module';

// Auth
import { UsersModule } from '../users/users.module';

@Module({
  imports: [DrizzleModule, UsersModule, S3Module],
  controllers: [UnitsController],
  providers: [
    // Use Cases
    CreateUnitUseCase,
    GetUnitByIdUseCase,
    ListPropertyUnitsUseCase,
    UpdateUnitUseCase,
    DeleteUnitUseCase,
    ChangeUnitStatusUseCase,
    GetUnitStatusHistoryUseCase,
    UploadUnitImageUseCase,
    DeleteUnitImageUseCase,
    SetPrimaryUnitImageUseCase,
    ReorderUnitImagesUseCase,

    // Repositories
    {
      provide: UNIT_REPOSITORY,
      useClass: DrizzleUnitRepository,
    },
    {
      provide: UNIT_STATUS_HISTORY_REPOSITORY,
      useClass: DrizzleUnitStatusHistoryRepository,
    },
    {
      provide: UNIT_IMAGE_REPOSITORY,
      useClass: DrizzleUnitImageRepository,
    },
  ],
  exports: [UNIT_REPOSITORY, UNIT_STATUS_HISTORY_REPOSITORY, UNIT_IMAGE_REPOSITORY],
})
export class UnitsModule {}
