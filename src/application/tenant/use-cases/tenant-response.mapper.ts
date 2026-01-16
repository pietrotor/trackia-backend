import { Tenant } from '@domain/tenant/entities/tenant.entity';
import { DocumentType } from '@domain/tenant/value-objects/document-type.vo';

export interface ReferenceContactResponse {
  id: string;
  fullName: string;
  phone: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
}

export interface TenantResponse {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phoneNumber: string;
  dateOfBirth: Date | null;
  nationality: string | null;
  email: string | null;
  referenceContacts: ReferenceContactResponse[];
  taxNumber: string | null;
  taxName: string | null;
  companyName: string | null;
  city: string | null;
  country: string | null;
  referenceAddresLine: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const mapTenantToResponse = (tenant: Tenant): TenantResponse => ({
  id: tenant.id,
  organizationId: tenant.organizationId,
  firstName: tenant.firstName,
  lastName: tenant.lastName,
  documentType: tenant.documentType,
  documentNumber: tenant.documentNumber,
  phoneNumber: tenant.phoneNumber,
  dateOfBirth: tenant.dateOfBirth ?? null,
  nationality: tenant.nationality ?? null,
  email: tenant.email ?? null,
  referenceContacts:
    tenant.referenceContacts?.map((contact) => ({
      id: contact.id,
      fullName: contact.fullName,
      phone: contact.phone,
      address: contact.address ?? null,
      latitude: contact.latitude ?? null,
      longitude: contact.longitude ?? null,
      description: contact.description ?? null,
    })) ?? [],
  taxNumber: tenant.taxNumber ?? null,
  taxName: tenant.taxName ?? null,
  companyName: tenant.companyName ?? null,
  city: tenant.city ?? null,
  country: tenant.country ?? null,
  referenceAddresLine: tenant.referenceAddresLine ?? null,
  isActive: tenant.isActive,
  createdAt: tenant.createdAt,
  updatedAt: tenant.updatedAt,
});
