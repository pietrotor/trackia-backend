import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { Auth, GetUser } from '@interface/http/common';
import { CreateTenantUseCase } from '@application/tenant/use-cases/create-tenant.use-case';
import { GetTenantsUseCase } from '@application/tenant/use-cases/get-tenants.use-case';
import { GetTenantUseCase } from '@application/tenant/use-cases/get-tenant.use-case';
import { UpdateTenantUseCase } from '@application/tenant/use-cases/update-tenant.use-case';
import { DeleteTenantUseCase } from '@application/tenant/use-cases/delete-tenant.use-case';
import { CreateTenantDto } from '@application/tenant/dto/create-tenant.dto';
import { UpdateTenantDto } from '@application/tenant/dto/update-tenant.dto';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantsController {
  constructor(
    private readonly createTenantUseCase: CreateTenantUseCase,
    private readonly getTenantsUseCase: GetTenantsUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly updateTenantUseCase: UpdateTenantUseCase,
    private readonly deleteTenantUseCase: DeleteTenantUseCase,
  ) {}

  @Post()
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new tenant',
    description:
      'Creates a tenant with optional reference contacts and billing data.',
  })
  @ApiBody({
    type: CreateTenantDto,
    description: 'Tenant data',
    examples: {
      individual: {
        summary: 'Natural person with references',
        value: {
          firstName: 'Juan',
          lastName: 'Perez',
          documentType: 'IDENTITY_DOCUMENT',
          documentNumber: '78542123',
          phoneNumber: '+59170000000',
          dateOfBirth: '1990-05-15',
          nationality: 'Bolivia',
          email: 'juan.perez@example.com',
          referenceContacts: [
            {
              fullName: 'Maria Lopez',
              phone: '+59171111111',
              address: 'Av. Busch #123',
              latitude: -17.7833,
              longitude: -63.1821,
              description: 'Hermana',
            },
          ],
          taxNumber: '5496132012',
          taxName: 'Servicios Perez SRL',
          companyName: null,
          city: 'Santa Cruz',
          country: 'Bolivia',
          referenceAddresLine: 'Entre 2do y 3er anillo',
          isActive: true,
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Tenant successfully created',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        firstName: 'Juan',
        lastName: 'Perez',
        documentType: 'IDENTITY_DOCUMENT',
        documentNumber: '78542123',
        phoneNumber: '+59170000000',
        dateOfBirth: '1990-05-15T00:00:00.000Z',
        nationality: 'Bolivia',
        email: 'juan.perez@example.com',
        referenceContacts: [
          {
            id: '223e4567-e89b-12d3-a456-426614174111',
            fullName: 'Maria Lopez',
            phone: '+59171111111',
            address: 'Av. Busch #123',
            latitude: -17.7833,
            longitude: -63.1821,
            description: 'Hermana',
          },
        ],
        taxNumber: '5496132012',
        taxName: 'Servicios Perez SRL',
        companyName: null,
        city: 'Santa Cruz',
        country: 'Bolivia',
        referenceAddresLine: 'Entre 2do y 3er anillo',
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid tenant data supplied',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  create(
    @Body() createTenantDto: CreateTenantDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.createTenantUseCase.execute(createTenantDto, organizationId);
  }

  @Get()
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all tenants',
    description:
      "Returns all tenants belonging to the authenticated user's organization.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of tenants',
    schema: {
      example: [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          organizationId: '123e4567-e89b-12d3-a456-426614170000',
          firstName: 'Juan',
          lastName: 'Perez',
          documentType: 'IDENTITY_DOCUMENT',
          documentNumber: '78542123',
          phoneNumber: '+59170000000',
          city: 'Santa Cruz',
          country: 'Bolivia',
          isActive: true,
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          organizationId: '123e4567-e89b-12d3-a456-426614170000',
          firstName: 'Ana',
          lastName: 'Gomez',
          documentType: 'PASSPORT',
          documentNumber: 'L1234567',
          phoneNumber: '+59172222222',
          city: 'La Paz',
          country: 'Bolivia',
          isActive: false,
          createdAt: '2024-02-01T00:00:00.000Z',
          updatedAt: '2024-02-01T00:00:00.000Z',
        },
      ],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  findAll(@GetUser('organizationId') organizationId: string) {
    return this.getTenantsUseCase.execute(organizationId);
  }

  @Get(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get tenant by ID',
    description: 'Retrieves detailed information about a specific tenant.',
  })
  @ApiParam({
    name: 'id',
    description: 'Tenant UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant details',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        firstName: 'Juan',
        lastName: 'Perez',
        documentType: 'IDENTITY_DOCUMENT',
        documentNumber: '78542123',
        phoneNumber: '+59170000000',
        dateOfBirth: '1990-05-15T00:00:00.000Z',
        nationality: 'Bolivia',
        email: 'juan.perez@example.com',
        referenceContacts: [],
        taxNumber: '5496132012',
        taxName: 'Servicios Perez SRL',
        companyName: null,
        city: 'Santa Cruz',
        country: 'Bolivia',
        referenceAddresLine: 'Entre 2do y 3er anillo',
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Tenant not found',
    schema: {
      example: {
        statusCode: 404,
        message:
          "Tenant with identifier '123e4567-e89b-12d3-a456-426614174000' not found",
        error: 'Not Found',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.getTenantUseCase.execute(id, organizationId);
  }

  @Put(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update tenant information',
    description:
      'Updates tenant core info or reference contacts. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    description: 'Tenant UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdateTenantDto,
    description: 'Tenant fields to update',
    examples: {
      contactUpdate: {
        summary: 'Update references',
        value: {
          referenceContacts: [
            {
              fullName: 'Carlos Lara',
              phone: '+59173333333',
            },
          ],
        },
      },
      statusUpdate: {
        summary: 'Toggle active flag',
        value: {
          isActive: false,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tenant successfully updated',
  })
  @ApiBadRequestResponse({
    description: 'Invalid tenant data supplied',
  })
  @ApiNotFoundResponse({
    description: 'Tenant not found',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDto: UpdateTenantDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.updateTenantUseCase.execute(
      id,
      updateTenantDto,
      organizationId,
    );
  }

  @Delete(':id')
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a tenant',
    description: 'Removes a tenant permanently from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'Tenant UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Tenant successfully deleted',
  })
  @ApiNotFoundResponse({
    description: 'Tenant not found',
    schema: {
      example: {
        statusCode: 404,
        message:
          "Tenant with identifier '123e4567-e89b-12d3-a456-426614174000' not found",
        error: 'Not Found',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.deleteTenantUseCase.execute(id, organizationId);
  }
}
