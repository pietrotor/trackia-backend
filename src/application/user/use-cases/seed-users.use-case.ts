import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import {
  UserRepository,
  USER_REPOSITORY,
} from '@domain/user/repositories/user.repository';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/repositories/organization.repository';
import {
  PropertyRepository,
  PROPERTY_REPOSITORY,
} from '@domain/properties/repositories/property.repository';
import {
  TenantRepository,
  TENANT_REPOSITORY,
} from '@domain/tenant/repositories/tenant.repository';
import {
  UnitRepository,
  UNIT_REPOSITORY,
} from '@domain/units/repositories/unit.repository';
import {
  UnitStatusHistoryRepository,
  UNIT_STATUS_HISTORY_REPOSITORY,
} from '@domain/units/repositories/unit-status-history.repository';
import {
  PropertyImageRepository,
  PROPERTY_IMAGE_REPOSITORY,
} from '@domain/properties/repositories/property-image.repository';
import {
  UnitImageRepository,
  UNIT_IMAGE_REPOSITORY,
} from '@domain/units/repositories/unit-image.repository';
import { Role } from '@domain/user/value-objects/role.vo';
import { PropertyType } from '@domain/properties/value-objects/type.vo';
import { DocumentType } from '@domain/tenant/value-objects/document-type.vo';
import {
  Unit,
  UnitType,
  UnitStatus,
} from '@domain/units/entities/unit.entity';
import { UnitStatusHistory } from '@domain/units/entities/unit-status-history.entity';
import { UnitFeatures } from '@domain/units/value-objects/unit-features.vo';
import { PropertyImage } from '@domain/properties/entities/property-image.entity';
import { UnitImage } from '@domain/units/entities/unit-image.entity';
import { DatabaseErrorHandler } from '@infrastructure/errors/database-error.handler';
import { S3Service } from '@infrastructure/storage/s3/s3.service';

interface SeedOrganization {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface SeedUser {
  name: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  password: string;
  roles: Role[];
}

interface SeedProperty {
  name: string;
  description: string;
  city: string;
  country: string;
  address: string;
  latitude: number;
  longitude: number;
  type: PropertyType;
}

interface SeedTenant {
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phoneNumber: string;
  email?: string;
  nationality?: string;
  referenceContacts?: {
    fullName: string;
    phone: string;
    address?: string;
    description?: string;
  }[];
}

interface SeedUnit {
  name: string;
  description: string;
  floor?: string;
  type: UnitType;
  rentPrice: number;
  rentCurrency: string;
  totalArea: number;
  bedrooms?: number;
  bathrooms?: number;
  features: UnitFeatures;
}

const initialOrganizations: SeedOrganization[] = [
  {
    name: 'Acme Corporation',
    email: 'contact@acme.com',
    phone: '+1234567890',
    address: '123 Main St, New York, USA',
  },
];

const initialUsers: SeedUser[] = [
  {
    name: 'Pietro',
    lastName: 'Torrico Escobar',
    phoneNumber: '69531998',
    email: 'torricopietro@gmail.com',
    password: bcrypt.hashSync('Pietrogato3@', 10),
    roles: [Role.ADMIN],
  },
  {
    name: 'Jose',
    lastName: 'Gomez Perez',
    phoneNumber: '78451233',
    email: 'test@test.com',
    password: bcrypt.hashSync('Abc123', 10),
    roles: [Role.USER],
  },
  {
    name: 'Maria',
    lastName: 'Rodriguez',
    phoneNumber: '70123456',
    email: 'maria@example.com',
    password: bcrypt.hashSync('Password123', 10),
    roles: [Role.USER],
  },
];

const initialProperties: SeedProperty[] = [
  {
    name: 'Edificio Central',
    description: 'Modern residential building in downtown',
    city: 'Santa Cruz',
    country: 'Bolivia',
    address: 'Av. San Martin #123',
    latitude: -17.783326,
    longitude: -63.182141,
    type: PropertyType.RESIDENTIAL_BUILDING,
  },
  {
    name: 'Complejo Los Pinos',
    description: 'Gated community with amenities',
    city: 'La Paz',
    country: 'Bolivia',
    address: 'Zona Sur, Calle 21',
    latitude: -16.523889,
    longitude: -68.079444,
    type: PropertyType.GATED_COMMUNITY,
  },
];

const initialTenants: SeedTenant[] = [
  {
    firstName: 'Carlos',
    lastName: 'Mendoza García',
    documentType: DocumentType.IDENTITY_DOCUMENT,
    documentNumber: '7894561',
    phoneNumber: '76543210',
    email: 'carlos.mendoza@email.com',
    nationality: 'Boliviano',
    referenceContacts: [
      {
        fullName: 'Ana Mendoza',
        phone: '71234567',
        address: 'Av. Banzer #456, Santa Cruz',
        description: 'Hermana',
      },
      {
        fullName: 'Roberto García',
        phone: '72345678',
        address: 'Calle Sucre #789, Santa Cruz',
        description: 'Tío',
      },
    ],
  },
  {
    firstName: 'Laura',
    lastName: 'Fernández Rojas',
    documentType: DocumentType.PASSPORT,
    documentNumber: 'P1234567',
    phoneNumber: '79876543',
    email: 'laura.fernandez@email.com',
    nationality: 'Argentina',
    referenceContacts: [
      {
        fullName: 'Miguel Fernández',
        phone: '73456789',
        address: 'Buenos Aires, Argentina',
        description: 'Padre',
      },
    ],
  },
  {
    firstName: 'Juan',
    lastName: 'Pérez Soto',
    documentType: DocumentType.DRIVER_LICENSE,
    documentNumber: 'DL987654',
    phoneNumber: '70123456',
    email: 'juan.perez@email.com',
    nationality: 'Boliviano',
  },
];

// Units for "Edificio Central" (first property)
const unitsForEdificioCentral: SeedUnit[] = [
  {
    name: 'Apartamento 101',
    description: 'Departamento de 2 dormitorios en planta baja',
    floor: '1',
    type: UnitType.RESIDENTIAL,
    rentPrice: 2500,
    rentCurrency: 'Bs',
    totalArea: 75.5,
    bedrooms: 2,
    bathrooms: 1,
    features: {
      furnished: false,
      petsAllowed: true,
      parkingSpaces: 1,
      hasBalcony: true,
    },
  },
  {
    name: 'Apartamento 201',
    description: 'Departamento amplio de 3 dormitorios',
    floor: '2',
    type: UnitType.RESIDENTIAL,
    rentPrice: 3500,
    rentCurrency: 'Bs',
    totalArea: 95,
    bedrooms: 3,
    bathrooms: 2,
    features: {
      furnished: true,
      petsAllowed: false,
      parkingSpaces: 2,
      hasBalcony: true,
      hasGarden: false,
    },
  },
  {
    name: 'Apartamento 301',
    description: 'Penthouse con vista panorámica',
    floor: '3',
    type: UnitType.RESIDENTIAL,
    rentPrice: 5000,
    rentCurrency: 'Bs',
    totalArea: 120,
    bedrooms: 3,
    bathrooms: 3,
    features: {
      furnished: true,
      petsAllowed: true,
      parkingSpaces: 2,
      hasBalcony: true,
      hasGarden: false,
    },
  },
  {
    name: 'Local Comercial 001',
    description: 'Local comercial en planta baja',
    floor: 'PB',
    type: UnitType.RETAIL,
    rentPrice: 4000,
    rentCurrency: 'Bs',
    totalArea: 60,
    features: {
      loadingDock: false,
      hasEletricalThreePhase: true,
      parkingSpaces: 2,
    },
  },
];

// Units for "Complejo Los Pinos" (second property)
const unitsForComplejoLosPinos: SeedUnit[] = [
  {
    name: 'Casa 5A',
    description: 'Casa familiar con jardín privado',
    type: UnitType.RESIDENTIAL,
    rentPrice: 6000,
    rentCurrency: 'Bs',
    totalArea: 150,
    bedrooms: 4,
    bathrooms: 3,
    features: {
      furnished: false,
      petsAllowed: true,
      parkingSpaces: 3,
      hasGarden: true,
      hasBalcony: false,
    },
  },
  {
    name: 'Casa 7B',
    description: 'Casa moderna de 3 dormitorios',
    type: UnitType.RESIDENTIAL,
    rentPrice: 4500,
    rentCurrency: 'Bs',
    totalArea: 110,
    bedrooms: 3,
    bathrooms: 2,
    features: {
      furnished: true,
      petsAllowed: true,
      parkingSpaces: 2,
      hasGarden: true,
      hasBalcony: true,
    },
  },
  {
    name: 'Oficina 10',
    description: 'Oficina administrativa en área comercial',
    type: UnitType.OFFICE,
    rentPrice: 3000,
    rentCurrency: 'Bs',
    totalArea: 45,
    features: {
      hasEletricalThreePhase: false,
      parkingSpaces: 1,
      ceilingHeight: 2.8,
    },
  },
];

@Injectable()
export class SeedUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: PropertyRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepository: TenantRepository,
    @Inject(UNIT_REPOSITORY)
    private readonly unitRepository: UnitRepository,
    @Inject(UNIT_STATUS_HISTORY_REPOSITORY)
    private readonly unitStatusHistoryRepository: UnitStatusHistoryRepository,
    @Inject(PROPERTY_IMAGE_REPOSITORY)
    private readonly propertyImageRepository: PropertyImageRepository,
    @Inject(UNIT_IMAGE_REPOSITORY)
    private readonly unitImageRepository: UnitImageRepository,
    private readonly s3Service: S3Service,
  ) {}

  async execute() {
    try {
      console.log('[SeedUsersUseCase] Starting seed process...');

      // Delete all existing data (HARD DELETE)
      await this.deleteAllData();

      // Create organizations first
      const createdOrganizations = await this.createOrganizations();
      const defaultOrganizationId = createdOrganizations[0].id;

      // Create seed users
      const createdUsers = await this.createUsers(defaultOrganizationId);

      // Create seed properties
      const createdProperties = await this.createProperties(
        defaultOrganizationId,
      );

      // Create seed tenants
      const createdTenants = await this.createTenants(defaultOrganizationId);

      // Create seed units for each property
      const createdUnits = await this.createUnits(
        defaultOrganizationId,
        createdProperties,
        createdUsers[0].id, // Use first user as the one who created the units
      );

      // Create seed images for properties
      await this.createPropertyImages(
        defaultOrganizationId,
        createdProperties,
        createdUsers[0].id,
      );

      // Create seed images for units
      await this.createUnitImages(
        defaultOrganizationId,
        createdUnits,
        createdUsers[0].id,
      );

      console.log('[SeedUsersUseCase] Seed process completed successfully!');

      return {
        message: 'Database seeded successfully',
        organization: {
          id: createdOrganizations[0].id,
          name: createdOrganizations[0].name,
          email: createdOrganizations[0].email,
        },
        users: createdUsers.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          roles: u.roles,
        })),
        properties: createdProperties.map((p) => ({
          id: p.id,
          name: p.name,
          city: p.city,
          country: p.country,
        })),
        tenants: createdTenants.map((t) => ({
          id: t.id,
          firstName: t.firstName,
          lastName: t.lastName,
          email: t.email,
          documentType: t.documentType,
        })),
        units: createdUnits.map((u) => ({
          id: u.id,
          name: u.name,
          propertyId: u.propertyId,
          type: u.type,
          currentStatus: u.currentStatus,
        })),
      };
    } catch (error) {
      console.error('[SeedUsersUseCase] Error during seed:', error);
      DatabaseErrorHandler.handle(error, 'SeedUsersUseCase');
    }
  }

  private async deleteAllData() {
    console.log('[SeedUsersUseCase] 🗑️  Deleting ALL data (hard delete)...');

    // Retrieve organizations once to reuse through deletion process
    const organizations = await this.organizationRepository.findAll();

    // Delete in correct order due to foreign keys
    // First delete unit images (depends on units) - DELETE FROM S3 AND DB
    console.log('[SeedUsersUseCase] Deleting all unit images from S3 and DB...');
    let deletedUnitImages = 0;
    for (const org of organizations) {
      const units = await this.unitRepository.findByOrganizationId(org.id);
      for (const unit of units) {
        const images = await this.unitImageRepository.findByUnitId(
          unit.id,
          org.id,
        );
        for (const image of images) {
          // Delete from S3 first
          try {
            await this.s3Service.deleteFile(image.key);
            console.log(`[SeedUsersUseCase]   🗑️  Deleted from S3: ${image.key}`);
          } catch (error) {
            console.warn(`[SeedUsersUseCase]   ⚠️  Failed to delete from S3: ${image.key}`, error.message);
          }
          // Then delete from database
          await this.unitImageRepository.delete(image.id, org.id);
          deletedUnitImages++;
        }
      }
    }
    console.log(`[SeedUsersUseCase] ✅ Deleted ${deletedUnitImages} unit images`);

    // Then delete property images (depends on properties) - DELETE FROM S3 AND DB
    console.log('[SeedUsersUseCase] Deleting all property images from S3 and DB...');
    let deletedPropertyImages = 0;
    for (const org of organizations) {
      const propertiesResult = await this.propertyRepository.findAll({
        organizationId: org.id,
      });
      for (const property of propertiesResult.data) {
        const images = await this.propertyImageRepository.findByPropertyId(
          property.id,
          org.id,
        );
        for (const image of images) {
          // Delete from S3 first
          try {
            await this.s3Service.deleteFile(image.key);
            console.log(`[SeedUsersUseCase]   🗑️  Deleted from S3: ${image.key}`);
          } catch (error) {
            console.warn(`[SeedUsersUseCase]   ⚠️  Failed to delete from S3: ${image.key}`, error.message);
          }
          // Then delete from database
          await this.propertyImageRepository.delete(image.id, org.id);
          deletedPropertyImages++;
        }
      }
    }
    console.log(
      `[SeedUsersUseCase] ✅ Deleted ${deletedPropertyImages} property images`,
    );

    // Then delete units (depends on properties and organization)
    console.log('[SeedUsersUseCase] Deleting all units...');
    let deletedUnits = 0;
    for (const org of organizations) {
      const units = await this.unitRepository.findByOrganizationId(org.id);
      for (const unit of units) {
        await this.unitRepository.delete(unit.id, org.id);
        deletedUnits++;
      }
    }
    console.log(`[SeedUsersUseCase] ✅ Deleted ${deletedUnits} units`);

    // Then delete tenants (depends on organization)
    console.log('[SeedUsersUseCase] Deleting all tenants...');
    let deletedTenants = 0;
    for (const org of organizations) {
      const tenants = await this.tenantRepository.findAll(org.id);
      for (const tenant of tenants) {
        await this.tenantRepository.delete(tenant.id, org.id);
        deletedTenants++;
      }
    }
    console.log(`[SeedUsersUseCase] ✅ Deleted ${deletedTenants} tenants`);

    // Then delete properties (depends on organization)
    console.log('[SeedUsersUseCase] Deleting all properties...');
    let deletedProperties = 0;
    for (const org of organizations) {
      const propertiesResult = await this.propertyRepository.findAll({
        organizationId: org.id,
      });
      for (const property of propertiesResult.data) {
        await this.propertyRepository.delete(property.id, org.id);
        deletedProperties++;
      }
    }
    console.log(
      `[SeedUsersUseCase] ✅ Deleted ${deletedProperties} properties`,
    );

    // Then delete users (depends on organization)
    console.log('[SeedUsersUseCase] Deleting all users...');
    await this.userRepository.deleteAll();
    console.log('[SeedUsersUseCase] ✅ Deleted all users');

    // Finally delete organizations (no dependencies)
    console.log('[SeedUsersUseCase] Deleting all organizations...');
    for (const org of organizations) {
      await this.organizationRepository.delete(org.id);
    }
    console.log(
      `[SeedUsersUseCase] ✅ Deleted ${organizations.length} organizations`,
    );
  }

  private async createOrganizations() {
    console.log(
      `[SeedUsersUseCase] Creating ${initialOrganizations.length} organizations...`,
    );
    const organizations = [];

    for (const orgData of initialOrganizations) {
      const organization = await this.organizationRepository.create({
        ...orgData,
        isActive: true,
        deleted: false,
      });
      organizations.push(organization);
      console.log(
        `[SeedUsersUseCase] ✅ Created organization: ${organization.name}`,
      );
    }

    return organizations;
  }

  private async createUsers(organizationId: string) {
    console.log(`[SeedUsersUseCase] Creating ${initialUsers.length} users...`);
    const users = [];

    for (const userData of initialUsers) {
      const user = await this.userRepository.create({
        ...userData,
        organizationId,
        isActive: true,
        deleted: false,
      });
      users.push(user);
      console.log(`[SeedUsersUseCase] ✅ Created user: ${user.email}`);
    }

    return users;
  }

  private async createProperties(organizationId: string) {
    console.log(
      `[SeedUsersUseCase] Creating ${initialProperties.length} properties...`,
    );
    const properties = [];

    for (const propertyData of initialProperties) {
      const property = await this.propertyRepository.create({
        ...propertyData,
        organizationId,
        isActive: true,
        deleted: false,
      });
      properties.push(property);
      console.log(`[SeedUsersUseCase] ✅ Created property: ${property.name}`);
    }

    return properties;
  }

  private async createTenants(organizationId: string) {
    console.log(
      `[SeedUsersUseCase] Creating ${initialTenants.length} tenants...`,
    );
    const tenants = [];

    for (const tenantData of initialTenants) {
      const tenant = await this.tenantRepository.create({
        ...tenantData,
        organizationId,
        isActive: true,
      });
      tenants.push(tenant);
      console.log(
        `[SeedUsersUseCase] ✅ Created tenant: ${tenant.firstName} ${tenant.lastName}`,
      );
    }

    return tenants;
  }

  private async createUnits(
    organizationId: string,
    properties: any[],
    userId: string,
  ) {
    const totalUnits =
      unitsForEdificioCentral.length + unitsForComplejoLosPinos.length;
    console.log(`[SeedUsersUseCase] Creating ${totalUnits} units...`);
    const units = [];

    // Create units for first property (Edificio Central)
    for (const unitData of unitsForEdificioCentral) {
      const unit = new Unit({
        id: crypto.randomUUID(),
        organizationId,
        propertyId: properties[0].id,
        ...unitData,
        currentStatus: UnitStatus.AVAILABLE,
        isActive: true,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await this.unitRepository.save(unit);

      // Create initial status history entry
      const historyEntry = new UnitStatusHistory({
        id: crypto.randomUUID(),
        unitId: unit.id,
        status: UnitStatus.AVAILABLE,
        previousStatus: null,
        changedBy: userId,
        changedAt: new Date(),
        notes: 'Initial status on unit creation',
      });
      await this.unitStatusHistoryRepository.save(historyEntry);

      units.push(unit);
      console.log(
        `[SeedUsersUseCase] ✅ Created unit: ${unit.name} at ${properties[0].name}`,
      );
    }

    // Create units for second property (Complejo Los Pinos)
    for (const unitData of unitsForComplejoLosPinos) {
      const unit = new Unit({
        id: crypto.randomUUID(),
        organizationId,
        propertyId: properties[1].id,
        ...unitData,
        currentStatus: UnitStatus.AVAILABLE,
        isActive: true,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await this.unitRepository.save(unit);

      // Create initial status history entry
      const historyEntry = new UnitStatusHistory({
        id: crypto.randomUUID(),
        unitId: unit.id,
        status: UnitStatus.AVAILABLE,
        previousStatus: null,
        changedBy: userId,
        changedAt: new Date(),
        notes: 'Initial status on unit creation',
      });
      await this.unitStatusHistoryRepository.save(historyEntry);

      units.push(unit);
      console.log(
        `[SeedUsersUseCase] ✅ Created unit: ${unit.name} at ${properties[1].name}`,
      );
    }

    return units;
  }

  private async createPropertyImages(
    organizationId: string,
    properties: any[],
    userId: string,
  ) {
    console.log('[SeedUsersUseCase] Creating property images...');
    let totalImages = 0;

    for (const property of properties) {
      // Create 3-5 images per property
      const numImages = Math.floor(Math.random() * 3) + 3; // Random between 3-5

      for (let i = 0; i < numImages; i++) {
        const imageId = crypto.randomUUID();
        const isPrimary = i === 0; // First image is primary
        const displayOrder = i;

        // Generate placeholder image URL (1200x800 for properties)
        const placeholderUrl = `https://placehold.co/1200x800/png?text=Property+${property.name.replace(/\s+/g, '+')}+${i + 1}`;

        const image = new PropertyImage({
          id: imageId,
          propertyId: property.id,
          organizationId,
          url: placeholderUrl,
          key: `seed/${organizationId}/properties/${property.id}/${imageId}.png`,
          filename: `property-${property.name.toLowerCase().replace(/\s+/g, '-')}-${i + 1}.png`,
          mimeType: 'image/png',
          sizeBytes: 150000, // Mock size: ~150KB
          width: 1200,
          height: 800,
          displayOrder,
          isPrimary,
          uploadedBy: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await this.propertyImageRepository.save(image);
        totalImages++;
      }

      console.log(
        `[SeedUsersUseCase] ✅ Created ${numImages} images for property: ${property.name}`,
      );
    }

    console.log(
      `[SeedUsersUseCase] ✅ Created ${totalImages} property images total`,
    );
  }

  private async createUnitImages(
    organizationId: string,
    units: any[],
    userId: string,
  ) {
    console.log('[SeedUsersUseCase] Creating unit images...');
    let totalImages = 0;

    for (const unit of units) {
      // Create 2-4 images per unit
      const numImages = Math.floor(Math.random() * 3) + 2; // Random between 2-4

      for (let i = 0; i < numImages; i++) {
        const imageId = crypto.randomUUID();
        const isPrimary = i === 0; // First image is primary
        const displayOrder = i;

        // Generate placeholder image URL (800x600 for units)
        const placeholderUrl = `https://placehold.co/800x600/png?text=Unit+${unit.name.replace(/\s+/g, '+')}+${i + 1}`;

        const image = new UnitImage({
          id: imageId,
          unitId: unit.id,
          organizationId,
          url: placeholderUrl,
          key: `seed/${organizationId}/units/${unit.id}/${imageId}.png`,
          filename: `unit-${unit.name.toLowerCase().replace(/\s+/g, '-')}-${i + 1}.png`,
          mimeType: 'image/png',
          sizeBytes: 100000, // Mock size: ~100KB
          width: 800,
          height: 600,
          displayOrder,
          isPrimary,
          uploadedBy: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await this.unitImageRepository.save(image);
        totalImages++;
      }

      console.log(
        `[SeedUsersUseCase] ✅ Created ${numImages} images for unit: ${unit.name}`,
      );
    }

    console.log(`[SeedUsersUseCase] ✅ Created ${totalImages} unit images total`);
  }
}
