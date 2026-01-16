import { Unit, UnitType, UnitStatus } from '../entities/unit.entity';

export interface FindUnitsByPropertyOptions {
  propertyId: string;
  organizationId: string;
  page?: number;
  limit?: number;
  search?: string;
  type?: UnitType;
  status?: UnitStatus;
}

export interface PaginatedUnits {
  data: Unit[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UnitRepository {
  save(unit: Unit): Promise<void>;
  findById(id: string, organizationId: string): Promise<Unit | null>;
  findByPropertyId(
    options: FindUnitsByPropertyOptions,
  ): Promise<PaginatedUnits>;
  findByOrganizationId(organizationId: string): Promise<Unit[]>;
  delete(id: string, organizationId: string): Promise<void>;
}

export const UNIT_REPOSITORY = 'UnitRepository';
