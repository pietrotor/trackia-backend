import {
  CreateTenantData,
  ReferenceContactData,
  UpdateTenantData,
} from '@domain/tenant/repositories/tenant.repository';

import { CreateTenantDto } from '../dto/create-tenant.dto';
import { UpdateTenantDto } from '../dto/update-tenant.dto';
import { ReferenceContactDto } from '../dto/reference-contact.dto';

const parseOptionalDate = (
  value?: string | null,
): Date | null | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  return new Date(value);
};

const normalizeCoordinate = (
  value?: number | string | null,
): number | null | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === '') {
    return null;
  }

  return Number(value);
};

const mapReferenceContacts = (
  contacts?: ReferenceContactDto[],
): ReferenceContactData[] | undefined => {
  if (contacts === undefined) {
    return undefined;
  }

  return contacts.map((contact) => ({
    fullName: contact.fullName,
    phone: contact.phone,
    address: contact.address ?? null,
    latitude: normalizeCoordinate(contact.latitude),
    longitude: normalizeCoordinate(contact.longitude),
    description: contact.description ?? null,
  }));
};

export const mapCreateTenantDtoToData = (
  dto: CreateTenantDto,
  organizationId: string,
): CreateTenantData => ({
  organizationId,
  firstName: dto.firstName,
  lastName: dto.lastName,
  documentType: dto.documentType,
  documentNumber: dto.documentNumber,
  phoneNumber: dto.phoneNumber,
  dateOfBirth: parseOptionalDate(dto.dateOfBirth),
  nationality: dto.nationality ?? undefined,
  email: dto.email ?? undefined,
  referenceContacts: mapReferenceContacts(dto.referenceContacts),
  taxNumber: dto.taxNumber ?? undefined,
  taxName: dto.taxName ?? undefined,
  companyName: dto.companyName ?? undefined,
  city: dto.city ?? undefined,
  country: dto.country ?? undefined,
  referenceAddresLine: dto.referenceAddresLine ?? undefined,
  isActive: dto.isActive ?? true,
});

export const mapUpdateTenantDtoToData = (
  dto: UpdateTenantDto,
): UpdateTenantData => {
  const updateData: UpdateTenantData = {};

  if (dto.firstName !== undefined) updateData.firstName = dto.firstName;
  if (dto.lastName !== undefined) updateData.lastName = dto.lastName;
  if (dto.documentType !== undefined)
    updateData.documentType = dto.documentType;
  if (dto.documentNumber !== undefined)
    updateData.documentNumber = dto.documentNumber;
  if (dto.phoneNumber !== undefined) updateData.phoneNumber = dto.phoneNumber;
  if (dto.dateOfBirth !== undefined)
    updateData.dateOfBirth = parseOptionalDate(dto.dateOfBirth);
  if (dto.nationality !== undefined) updateData.nationality = dto.nationality;
  if (dto.email !== undefined) updateData.email = dto.email;
  if (dto.referenceContacts !== undefined)
    updateData.referenceContacts = mapReferenceContacts(dto.referenceContacts);
  if (dto.taxNumber !== undefined) updateData.taxNumber = dto.taxNumber;
  if (dto.taxName !== undefined) updateData.taxName = dto.taxName;
  if (dto.companyName !== undefined) updateData.companyName = dto.companyName;
  if (dto.city !== undefined) updateData.city = dto.city;
  if (dto.country !== undefined) updateData.country = dto.country;
  if (dto.referenceAddresLine !== undefined)
    updateData.referenceAddresLine = dto.referenceAddresLine;
  if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

  return updateData;
};
