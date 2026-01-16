import { Module } from '@nestjs/common';

import { TenantsController } from './tenants.controller';

import { CreateTenantUseCase } from '@application/tenant/use-cases/create-tenant.use-case';
import { GetTenantsUseCase } from '@application/tenant/use-cases/get-tenants.use-case';
import { GetTenantUseCase } from '@application/tenant/use-cases/get-tenant.use-case';
import { UpdateTenantUseCase } from '@application/tenant/use-cases/update-tenant.use-case';
import { DeleteTenantUseCase } from '@application/tenant/use-cases/delete-tenant.use-case';

import { TENANT_REPOSITORY } from '@domain/tenant/repositories/tenant.repository';

import { DrizzleModule } from '@infrastructure/persistence/drizzle/drizzle.module';
import { TenantRepositoryImpl } from '@infrastructure/persistence/repositories/tenant.repository.impl';

import { UsersModule } from '../users/users.module';

@Module({
  imports: [DrizzleModule, UsersModule],
  controllers: [TenantsController],
  providers: [
    CreateTenantUseCase,
    GetTenantsUseCase,
    GetTenantUseCase,
    UpdateTenantUseCase,
    DeleteTenantUseCase,
    {
      provide: TENANT_REPOSITORY,
      useClass: TenantRepositoryImpl,
    },
  ],
  exports: [TENANT_REPOSITORY],
})
export class TenantsModule {}
