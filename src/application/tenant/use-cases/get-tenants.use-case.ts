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
export class GetTenantsUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(organizationId: string): Promise<TenantResponse[]> {
    try {
      const tenants = await this.tenantRepository.findAll(organizationId);
      return tenants.map(mapTenantToResponse);
    } catch (error) {
      DatabaseErrorHandler.handle(error, 'GetTenantsUseCase');
    }
  }
}
