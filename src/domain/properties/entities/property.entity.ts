import { PropertyType } from '../value-objects/type.vo';
import { PropertyImage } from './property-image.entity';

export interface PropertyProps {
  id: string;
  name: string;
  address: string;
  description: string | null;
  country: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  organizationId: string;
  isActive: boolean | null;
  type: PropertyType;
  deleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  images?: PropertyImage[];
}

export class Property {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly address: string;
  public readonly city: string;
  public readonly country: string;
  public readonly latitude: number | null;
  public readonly longitude: number | null;
  public readonly organizationId: string;
  public readonly type: PropertyType;
  public readonly isActive: boolean;
  public readonly deleted: boolean;
  public readonly createdAt?: Date;
  public readonly updatedAt?: Date;
  public readonly images: PropertyImage[];

  constructor(props: PropertyProps) {
    this.id = props.id;
    this.name = props.name;
    this.description = props.description;
    this.address = props.address;
    this.city = props.city;
    this.country = props.country;
    this.latitude = props.latitude;
    this.longitude = props.longitude;
    this.organizationId = props.organizationId;
    this.type = props.type;
    this.isActive = props.isActive;
    this.deleted = props.deleted;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.images = props.images || [];
  }

  // Business logic methods
  activate(): Property {
    return new Property({
      id: this.id,
      name: this.name,
      description: this.description,
      address: this.address,
      city: this.city,
      country: this.country,
      latitude: this.latitude,
      longitude: this.longitude,
      organizationId: this.organizationId,
      type: this.type,
      isActive: true,
      deleted: this.deleted,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }

  deactivate(): Property {
    return new Property({
      id: this.id,
      name: this.name,
      description: this.description,
      city: this.city,
      country: this.country,
      address: this.address,
      latitude: this.latitude,
      longitude: this.longitude,
      organizationId: this.organizationId,
      type: this.type,
      isActive: false,
      deleted: this.deleted,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    });
  }
}
