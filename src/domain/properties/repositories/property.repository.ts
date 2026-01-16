import { Property } from '../entities/property.entity';
import { PropertyType } from '../value-objects/type.vo';

export interface CreatePropertyData {
  name: string;
  description: string;
  city: string;
  country: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  organizationId: string;
  type: PropertyType;
  isActive: boolean;
  deleted?: boolean;
}

export interface FindAllPropertiesOptions {
  organizationId: string;
  page?: number;
  limit?: number;
  search?: string;
  type?: PropertyType;
}

export interface PaginatedProperties {
  data: Property[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PropertyRepository {
  create(property: CreatePropertyData): Promise<Property>;
  findById(id: string, organizationId: string): Promise<Property | null>;
  findAll(options: FindAllPropertiesOptions): Promise<PaginatedProperties>;
  update(
    id: string,
    property: Partial<Property>,
    organizationId: string,
  ): Promise<Property>;
  delete(id: string, organizationId: string): Promise<void>;
}

// Token for dependency injection
export const PROPERTY_REPOSITORY = 'PropertyRepository';
