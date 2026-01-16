import { Inject, Injectable } from '@nestjs/common';

import {
  TENANT_REPOSITORY,
  TenantRepository,
} from '@domain/tenant/repositories/tenant.repository';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';

import { CreateTenantDto } from '../dto/create-tenant.dto';
import { mapCreateTenantDtoToData } from './tenant-request.mapper';
import {
  mapTenantToResponse,
  TenantResponse,
} from './tenant-response.mapper';

@Injectable()
export class CreateTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(
    dto: CreateTenantDto,
    organizationId: string,
  ): Promise<TenantResponse> {
    try {
      const tenant = await this.tenantRepository.create(
        mapCreateTenantDtoToData(dto, organizationId),
      );

      return mapTenantToResponse(tenant);
    } catch (error) {
      DatabaseErrorHandler.handle(error, 'CreateTenantUseCase');
    }
  }
}
