import { Injectable } from '@nestjs/common';
import { eq, and, inArray } from 'drizzle-orm';

import {
  TenantRepository,
  CreateTenantData,
  UpdateTenantData,
} from '@domain/tenant/repositories/tenant.repository';
import { Tenant } from '@domain/tenant/entities/tenant.entity';
import { DrizzleService } from '../drizzle/drizzle.service';
import {
  tenants,
  tenantReferenceContacts,
  ReferenceContactSchema,
} from '../drizzle/schema';
import { TenantMapper } from '../drizzle/mappers/tenant.mapper';

@Injectable()
export class TenantRepositoryImpl implements TenantRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(data: CreateTenantData): Promise<Tenant> {
    // Create tenant
    const [tenantSchema] = await this.drizzle.db
      .insert(tenants)
      .values({
        organizationId: data.organizationId,
        firstName: data.firstName,
        lastName: data.lastName,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        phoneNumber: data.phoneNumber,
        dateOfBirth: data.dateOfBirth
          ? data.dateOfBirth.toISOString().split('T')[0]
          : null,
        nationality: data.nationality ?? null,
        email: data.email ?? null,
        taxNumber: data.taxNumber ?? null,
        taxName: data.taxName ?? null,
        companyName: data.companyName ?? null,
        city: data.city ?? null,
        country: data.country ?? null,
        referenceAddresLine: data.referenceAddresLine ?? null,
        isActive: data.isActive,
        deleted: false,
      })
      .returning();

    // Create reference contacts if provided
    let contactSchemas = [];
    if (data.referenceContacts && data.referenceContacts.length > 0) {
      const contactsData = data.referenceContacts.map((contact) => ({
        tenantId: tenantSchema.id,
        fullName: contact.fullName,
        phone: contact.phone,
        address: contact.address ?? null,
        latitude: contact.latitude?.toString() ?? null,
        longitude: contact.longitude?.toString() ?? null,
        description: contact.description ?? null,
      }));

      contactSchemas = await this.drizzle.db
        .insert(tenantReferenceContacts)
        .values(contactsData)
        .returning();
    }

    return TenantMapper.toDomain(tenantSchema, contactSchemas);
  }

  async findById(id: string, organizationId: string): Promise<Tenant | null> {
    const [tenantSchema] = await this.drizzle.db
      .select()
      .from(tenants)
      .where(
        and(
          eq(tenants.id, id),
          eq(tenants.organizationId, organizationId),
          eq(tenants.deleted, false),
        ),
      );

    if (!tenantSchema) {
      return null;
    }

    const contactSchemas = await this.drizzle.db
      .select()
      .from(tenantReferenceContacts)
      .where(eq(tenantReferenceContacts.tenantId, id));

    return TenantMapper.toDomain(tenantSchema, contactSchemas);
  }

  async findAll(organizationId: string): Promise<Tenant[]> {
    const tenantSchemas = await this.drizzle.db
      .select()
      .from(tenants)
      .where(
        and(eq(tenants.organizationId, organizationId), eq(tenants.deleted, false)),
      );

    const tenantIds = tenantSchemas.map((t) => t.id);

    const allContacts: ReferenceContactSchema[] =
      tenantIds.length > 0
        ? await this.drizzle.db
            .select()
            .from(tenantReferenceContacts)
            .where(inArray(tenantReferenceContacts.tenantId, tenantIds))
        : [];

    // Group contacts by tenant ID
    const contactsByTenantId = new Map<string, ReferenceContactSchema[]>();
    for (const contact of allContacts) {
      const contacts = contactsByTenantId.get(contact.tenantId) || [];
      contacts.push(contact);
      contactsByTenantId.set(contact.tenantId, contacts);
    }

    return tenantSchemas.map((tenantSchema) =>
      TenantMapper.toDomain(
        tenantSchema,
        contactsByTenantId.get(tenantSchema.id) || [],
      ),
    );
  }

  async update(
    id: string,
    data: UpdateTenantData,
    organizationId: string,
  ): Promise<Tenant> {
    const updateData: any = {};

    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.documentType !== undefined)
      updateData.documentType = data.documentType;
    if (data.documentNumber !== undefined)
      updateData.documentNumber = data.documentNumber;
    if (data.phoneNumber !== undefined)
      updateData.phoneNumber = data.phoneNumber;
    if (data.dateOfBirth !== undefined)
      updateData.dateOfBirth = data.dateOfBirth
        ? data.dateOfBirth.toISOString().split('T')[0]
        : null;
    if (data.nationality !== undefined)
      updateData.nationality = data.nationality;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.taxNumber !== undefined) updateData.taxNumber = data.taxNumber;
    if (data.taxName !== undefined) updateData.taxName = data.taxName;
    if (data.companyName !== undefined)
      updateData.companyName = data.companyName;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.referenceAddresLine !== undefined)
      updateData.referenceAddresLine = data.referenceAddresLine;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    updateData.updatedAt = new Date();

    const [tenantSchema] = await this.drizzle.db
      .update(tenants)
      .set(updateData)
      .where(
        and(
          eq(tenants.id, id),
          eq(tenants.organizationId, organizationId),
          eq(tenants.deleted, false),
        ),
      )
      .returning();

    // Handle reference contacts update if provided
    if (data.referenceContacts !== undefined) {
      // Delete existing contacts
      await this.drizzle.db
        .delete(tenantReferenceContacts)
        .where(eq(tenantReferenceContacts.tenantId, id));

      // Insert new contacts
      if (data.referenceContacts.length > 0) {
        const contactsData = data.referenceContacts.map((contact) => ({
          tenantId: id,
          fullName: contact.fullName,
          phone: contact.phone,
          address: contact.address ?? null,
          latitude: contact.latitude?.toString() ?? null,
          longitude: contact.longitude?.toString() ?? null,
          description: contact.description ?? null,
        }));

        await this.drizzle.db
          .insert(tenantReferenceContacts)
          .values(contactsData);
      }
    }

    // Fetch updated tenant with contacts
    const contactSchemas = await this.drizzle.db
      .select()
      .from(tenantReferenceContacts)
      .where(eq(tenantReferenceContacts.tenantId, id));

    return TenantMapper.toDomain(tenantSchema, contactSchemas);
  }

  async delete(id: string, organizationId: string): Promise<void> {
    await this.drizzle.db
      .delete(tenants)
      .where(
        and(
          eq(tenants.id, id),
          eq(tenants.organizationId, organizationId),
        ),
      );
  }
}
