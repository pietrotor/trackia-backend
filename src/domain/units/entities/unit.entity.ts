import { UnitFeatures } from '../value-objects/unit-features.vo';
import { UnitImage } from './unit-image.entity';

export enum UnitType {
  RESIDENTIAL = 'RESIDENTIAL',
  COMMERCIAL = 'COMMERCIAL',
  OFFICE = 'OFFICE',
  WAREHOUSE = 'WAREHOUSE',
  LAND = 'LAND',
  RETAIL = 'RETAIL',
  OTHER = 'OTHER',
}

export enum UnitStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE',
  RESERVED = 'RESERVED',
  INACTIVE = 'INACTIVE',
  UNDER_RENOVATION = 'UNDER_RENOVATION',
}

export interface UnitProps {
  id: string;
  organizationId: string;
  propertyId: string;
  name: string;
  description?: string | null;
  floor?: string | null;
  type: UnitType;
  currentStatus: UnitStatus;
  rentPrice: number;
  rentCurrency: string;
  totalArea: number;
  bedrooms?: number | null;
  bathrooms?: number | null;
  features: UnitFeatures;
  isActive: boolean;
  deleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  images?: UnitImage[];
}

export class Unit {
  public readonly id: string;
  public readonly organizationId: string;
  public readonly propertyId: string;
  public readonly name: string;
  public readonly description: string | null;
  public readonly floor: string | null;
  public readonly type: UnitType;
  public readonly currentStatus: UnitStatus;
  public readonly rentPrice: number;
  public readonly rentCurrency: string;
  public readonly totalArea: number;
  public readonly bedrooms: number | null;
  public readonly bathrooms: number | null;
  public readonly features: UnitFeatures;
  public readonly isActive: boolean;
  public readonly deleted: boolean;
  public readonly createdAt?: Date;
  public readonly images: UnitImage[];
  public readonly updatedAt?: Date;

  constructor(props: UnitProps) {
    this.id = props.id;
    this.organizationId = props.organizationId;
    this.propertyId = props.propertyId;
    this.name = props.name;
    this.description = props.description ?? null;
    this.floor = props.floor ?? null;
    this.type = props.type;
    this.currentStatus = props.currentStatus;
    this.rentPrice = props.rentPrice;
    this.rentCurrency = props.rentCurrency;
    this.totalArea = props.totalArea;
    this.bedrooms = props.bedrooms ?? null;
    this.bathrooms = props.bathrooms ?? null;
    this.features = props.features;
    this.isActive = props.isActive;
    this.deleted = props.deleted;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.images = props.images || [];
  }

  update(
    props: Partial<Omit<UnitProps, 'id' | 'organizationId' | 'propertyId'>>,
  ): Unit {
    return new Unit({
      ...this,
      ...props,
      updatedAt: new Date(),
    });
  }

  changeStatus(newStatus: UnitStatus): Unit {
    return new Unit({
      ...this,
      currentStatus: newStatus,
      updatedAt: new Date(),
    });
  }
}
