import { Inject, Injectable } from '@nestjs/common';

import {
  TENANT_REPOSITORY,
  TenantRepository,
} from '@domain/tenant/repositories/tenant.repository';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';

import { UpdateTenantDto } from '../dto/update-tenant.dto';
import { mapUpdateTenantDtoToData } from './tenant-request.mapper';
import {
  mapTenantToResponse,
  TenantResponse,
} from './tenant-response.mapper';

@Injectable()
export class UpdateTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateTenantDto,
    organizationId: string,
  ): Promise<TenantResponse> {
    try {
      await this.ensureTenantExists(id, organizationId);

      const tenant = await this.tenantRepository.update(
        id,
        mapUpdateTenantDtoToData(dto),
        organizationId,
      );

      return mapTenantToResponse(tenant);
    } catch (error) {
      if (error.status) throw error;
      DatabaseErrorHandler.handle(error, 'UpdateTenantUseCase');
    }
  }

  private async ensureTenantExists(id: string, organizationId: string) {
    const tenant = await this.tenantRepository.findById(id, organizationId);
    if (!tenant) {
      DatabaseErrorHandler.handleNotFound('Tenant', id);
    }
  }
}
