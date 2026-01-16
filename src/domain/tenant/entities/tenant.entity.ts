import { BaseEntity } from '@domain/common/entities/base-entity.entity';
import { ReferenceContact } from '../value-objects/reference-contact.vo';
import { DocumentType } from '../value-objects/document-type.vo';

export interface TenantProps extends BaseEntity {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phoneNumber: string;
  dateOfBirth?: Date | null;
  nationality?: string | null;
  email?: string | null;
  referenceContacts?: ReferenceContact[];
  taxNumber?: string | null;
  taxName?: string | null;
  companyName?: string | null;
  city?: string | null;
  country?: string | null;
  referenceAddresLine?: string | null;
  isActive: boolean;
}

export class Tenant {
  public readonly id: string;
  public readonly firstName: string;
  public readonly lastName: string;
  public readonly organizationId: string;
  public readonly documentType: DocumentType;
  public readonly documentNumber: string;
  public readonly phoneNumber: string;
  public readonly dateOfBirth?: Date | null;
  public readonly nationality?: string | null;
  public readonly email?: string | null;
  public readonly referenceContacts?: ReferenceContact[];
  public readonly taxNumber?: string | null;
  public readonly taxName?: string | null;
  public readonly companyName?: string | null;
  public readonly city?: string | null;
  public readonly country?: string | null;
  public readonly referenceAddresLine?: string | null;
  public readonly isActive: boolean;
  public readonly deleted: boolean;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  private constructor(props: TenantProps) {
    this.id = props.id;
    this.organizationId = props.organizationId;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.documentType = props.documentType;
    this.documentNumber = props.documentNumber;
    this.phoneNumber = props.phoneNumber;
    this.dateOfBirth = props.dateOfBirth;
    this.nationality = props.nationality;
    this.email = props.email;
    this.referenceContacts = props.referenceContacts;
    this.taxNumber = props.taxNumber;
    this.taxName = props.taxName;
    this.companyName = props.companyName;
    this.city = props.city;
    this.country = props.country;
    this.referenceAddresLine = props.referenceAddresLine;
    this.isActive = props.isActive;
    this.deleted = props.deleted;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: TenantProps): Tenant {
    return new Tenant(props);
  }

  addReferenceContact(contact: ReferenceContact): Tenant {
    return new Tenant({
      ...this,
      referenceContacts: [...this.referenceContacts, contact],
      updatedAt: new Date(),
    });
  }

  removeReferenceContact(index: number): Tenant {
    const newContacts = this.referenceContacts.filter((_, i) => i !== index);
    return new Tenant({
      ...this,
      referenceContacts: newContacts,
      updatedAt: new Date(),
    });
  }

  getContactsWithLocation(): ReferenceContact[] {
    return this.referenceContacts.filter((contact) => contact.hasLocation());
  }

  activate(): Tenant {
    return new Tenant({ ...this, isActive: true, updatedAt: new Date() });
  }

  deactivate(): Tenant {
    return new Tenant({ ...this, isActive: false, updatedAt: new Date() });
  }
}
