import { Inject, Injectable } from '@nestjs/common';

import {
  TENANT_REPOSITORY,
  TenantRepository,
} from '@domain/tenant/repositories/tenant.repository';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';

@Injectable()
export class DeleteTenantUseCase {
  constructor(
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<void> {
    try {
      const tenant = await this.tenantRepository.findById(id, organizationId);

      if (!tenant) {
        DatabaseErrorHandler.handleNotFound('Tenant', id);
      }

      await this.tenantRepository.delete(id, organizationId);
    } catch (error) {
      if (error.status) throw error;
      DatabaseErrorHandler.handle(error, 'DeleteTenantUseCase');
    }
  }
}
