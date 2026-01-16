import { Inject, Injectable } from '@nestjs/common';

import {
  TENANT_REPOSITORY,
  TenantRepository,
} from '@domain/tenant/repositories/tenant.repository';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';

import {
  mapTenantToResponse,
  TenantResponse,
} from './tenant-response.mapper';

@Injectable()
export class GetTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<TenantResponse> {
    try {
      const tenant = await this.tenantRepository.findById(id, organizationId);

      const tenantEntity =
        tenant ?? DatabaseErrorHandler.handleNotFound('Tenant', id);

      return mapTenantToResponse(tenantEntity);
    } catch (error) {
      if (error.status) throw error;
      DatabaseErrorHandler.handle(error, 'GetTenantUseCase');
    }
  }
}
