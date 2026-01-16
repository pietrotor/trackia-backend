import { Module } from '@nestjs/common';

// Controllers
import { SeedController } from './seed.controller';

// Use Cases
import { SeedUsersUseCase } from '@application/user/use-cases/seed-users.use-case';

// Modules
import { UsersModule } from '../users/users.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { PropertiesModule } from '../properties/properties.module';
import { TenantsModule } from '../tenants/tenants.module';
import { UnitsModule } from '../units/units.module';
import { S3Module } from '@infrastructure/storage/s3/s3.module';

@Module({
  imports: [
    UsersModule,
    OrganizationsModule,
    PropertiesModule,
    TenantsModule,
    UnitsModule,
    S3Module,
  ],
  controllers: [SeedController],
  providers: [SeedUsersUseCase],
})
export class SeedModule {}
