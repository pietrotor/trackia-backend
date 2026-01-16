import { Property } from '@domain/properties/entities/property.entity';

export interface PaginatedPropertiesDto {
  data: Property[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
