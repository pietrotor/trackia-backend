import { Tenant } from '@domain/tenant/entities/tenant.entity';
import { ReferenceContact } from '@domain/tenant/value-objects/reference-contact.vo';
import { DocumentType } from '@domain/tenant/value-objects/document-type.vo';
import { ReferenceContactSchema, TenantSchema } from '../schema';

export class TenantMapper {
  private static mapDocumentTypeToDomain(
    schemaType: TenantSchema['documentType'],
  ): DocumentType {
    switch (schemaType) {
      case 'IDENTITY_DOCUMENT':
        return DocumentType.IDENTITY_DOCUMENT;
      case 'PASSPORT':
        return DocumentType.PASSPORT;
      case 'DRIVER_LICENSE':
        return DocumentType.DRIVER_LICENSE;
      default:
        throw new Error(`Unknown document type: ${schemaType}`);
    }
  }

  // Map domain DocumentType to schema documentType
  private static mapDocumentTypeToSchema(
    domainType: string,
  ): 'IDENTITY_DOCUMENT' | 'PASSPORT' | 'DRIVER_LICENSE' {
    switch (domainType) {
      case DocumentType.IDENTITY_DOCUMENT:
      case 'IDENTITY_DOCUMENT':
        return 'IDENTITY_DOCUMENT';
      case DocumentType.PASSPORT:
      case 'PASSPORT':
        return 'PASSPORT';
      case DocumentType.DRIVER_LICENSE:
      case 'DRIVER_LICENSE':
        return 'DRIVER_LICENSE';
      default:
        throw new Error(`Unknown document type: ${domainType}`);
    }
  }

  static toDomain(
    schema: TenantSchema,
    referenceContacts: ReferenceContactSchema[] = [],
  ): Tenant {
    const contacts = referenceContacts.map((contact) =>
      ReferenceContact.create({
        id: contact.id,
        fullName: contact.fullName,
        phone: contact.phone,
        address: contact.address ?? undefined,
        latitude: contact.latitude ? parseFloat(contact.latitude) : null,
        longitude: contact.longitude ? parseFloat(contact.longitude) : null,
        description: contact.description ?? undefined,
      }),
    );

    return Tenant.create({
      id: schema.id,
      organizationId: schema.organizationId,
      firstName: schema.firstName,
      lastName: schema.lastName,
      documentType: this.mapDocumentTypeToDomain(schema.documentType),
      documentNumber: schema.documentNumber,
      phoneNumber: schema.phoneNumber,
      dateOfBirth: schema.dateOfBirth ? new Date(schema.dateOfBirth) : null,
      nationality: schema.nationality,
      email: schema.email,
      referenceContacts: contacts.length > 0 ? contacts : undefined,
      taxNumber: schema.taxNumber,
      taxName: schema.taxName,
      companyName: schema.companyName,
      city: schema.city,
      country: schema.country,
      referenceAddresLine: schema.referenceAddresLine,
      isActive: schema.isActive,
      deleted: schema.deleted,
      createdAt: schema.createdAt,
      updatedAt: schema.updatedAt,
    });
  }

  static toSchema(tenant: Tenant) {
    return {
      id: tenant.id,
      organizationId: tenant.organizationId,
      firstName: tenant.firstName,
      lastName: tenant.lastName,
      documentType: this.mapDocumentTypeToSchema(String(tenant.documentType)),
      documentNumber: tenant.documentNumber,
      phoneNumber: tenant.phoneNumber,
      dateOfBirth: tenant.dateOfBirth
        ? tenant.dateOfBirth.toISOString().split('T')[0]
        : null,
      nationality: tenant.nationality ?? null,
      email: tenant.email ?? null,
      taxNumber: tenant.taxNumber ?? null,
      taxName: tenant.taxName ?? null,
      companyName: tenant.companyName ?? null,
      city: tenant.city ?? null,
      country: tenant.country ?? null,
      referenceAddresLine: tenant.referenceAddresLine ?? null,
      isActive: tenant.isActive,
      deleted: tenant.deleted,
      createdAt: tenant.createdAt,
      updatedAt: tenant.updatedAt,
    };
  }

  static referenceContactsToSchema(
    tenantId: string,
    contacts: ReferenceContact[],
  ) {
    return contacts.map((contact) => ({
      tenantId,
      fullName: contact.fullName,
      phone: contact.phone,
      address: contact.address ?? null,
      latitude: contact.latitude?.toString() ?? null,
      longitude: contact.longitude?.toString() ?? null,
      description: contact.description ?? null,
    }));
  }
}
