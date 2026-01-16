import { Tenant } from '../entities/tenant.entity';
import { DocumentType } from '../value-objects/document-type.vo';

export interface ReferenceContactData {
  fullName: string;
  phone: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
}

export interface CreateTenantData {
  organizationId: string;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phoneNumber: string;
  dateOfBirth?: Date | null;
  nationality?: string | null;
  email?: string | null;
  referenceContacts?: ReferenceContactData[];
  taxNumber?: string | null;
  taxName?: string | null;
  companyName?: string | null;
  city?: string | null;
  country?: string | null;
  referenceAddresLine?: string | null;
  isActive: boolean;
}

export type UpdateTenantData = Partial<CreateTenantData>;

export interface TenantRepository {
  create(tenant: CreateTenantData): Promise<Tenant>;
  findById(id: string, organizationId: string): Promise<Tenant | null>;
  findAll(organizationId: string): Promise<Tenant[]>;
  update(
    id: string,
    tenant: UpdateTenantData,
    organizationId: string,
  ): Promise<Tenant>;
  delete(id: string, organizationId: string): Promise<void>;
}

// Token for dependency injection
export const TENANT_REPOSITORY = 'TENANT_REPOSITORY';
