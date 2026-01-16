import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseBoolPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiBody,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
  ApiCreatedResponse,
  ApiConsumes,
} from '@nestjs/swagger';
import { CreateUnitUseCase } from '@application/units/use-cases/create-unit.use-case';
import { GetUnitByIdUseCase } from '@application/units/use-cases/get-unit-by-id.use-case';
import { ListPropertyUnitsUseCase } from '@application/units/use-cases/list-property-units.use-case';
import { UpdateUnitUseCase } from '@application/units/use-cases/update-unit.use-case';
import { DeleteUnitUseCase } from '@application/units/use-cases/delete-unit.use-case';
import { ChangeUnitStatusUseCase } from '@application/units/use-cases/change-unit-status.use-case';
import { GetUnitStatusHistoryUseCase } from '@application/units/use-cases/get-unit-status-history.use-case';
import { UploadUnitImageUseCase } from '@application/units/use-cases/upload-unit-image.use-case';
import { DeleteUnitImageUseCase } from '@application/units/use-cases/delete-unit-image.use-case';
import { SetPrimaryUnitImageUseCase } from '@application/units/use-cases/set-primary-unit-image.use-case';
import { ReorderUnitImagesUseCase } from '@application/units/use-cases/reorder-unit-images.use-case';
import { CreateUnitDto } from '@application/units/dto/unit/create-unit.dto';
import { UpdateUnitDto } from '@application/units/dto/unit/update-unit.dto';
import { ChangeUnitStatusDto } from '@application/units/dto/change-unit-status.dto';
import { UnitResponseDto } from '@application/units/dto/unit/unit.response.dto';
import { QueryUnitsDto } from '@application/units/dto/query-units.dto';
import { ReorderImagesDto } from '@application/units/dto/reorder-images.dto';
import { Auth, GetUser } from '@interface/http/common';
import { User } from '@domain/user/entities/user.entity';

@ApiTags('Units')
@Controller('units')
export class UnitsController {
  constructor(
    private readonly createUnitUseCase: CreateUnitUseCase,
    private readonly getUnitByIdUseCase: GetUnitByIdUseCase,
    private readonly listPropertyUnitsUseCase: ListPropertyUnitsUseCase,
    private readonly updateUnitUseCase: UpdateUnitUseCase,
    private readonly deleteUnitUseCase: DeleteUnitUseCase,
    private readonly changeUnitStatusUseCase: ChangeUnitStatusUseCase,
    private readonly getUnitStatusHistoryUseCase: GetUnitStatusHistoryUseCase,
    private readonly uploadUnitImageUseCase: UploadUnitImageUseCase,
    private readonly deleteUnitImageUseCase: DeleteUnitImageUseCase,
    private readonly setPrimaryUnitImageUseCase: SetPrimaryUnitImageUseCase,
    private readonly reorderUnitImagesUseCase: ReorderUnitImagesUseCase,
  ) {}

  @Post()
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new unit',
    description: 'Creates a new unit for a property. Requires authentication.',
  })
  @ApiBody({
    type: CreateUnitDto,
    description: 'Unit data',
    examples: {
      residential: {
        summary: 'Residential Unit',
        value: {
          organizationId: '123e4567-e89b-12d3-a456-426614170000',
          propertyId: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Apartment 101',
          description: 'Spacious 2-bedroom apartment',
          floor: '1',
          type: 'RESIDENTIAL',
          rentPrice: 1500,
          rentCurrency: 'USD',
          totalArea: 85.5,
          bedrooms: 2,
          bathrooms: 2,
          features: {
            furnished: true,
            petsAllowed: false,
            parkingSpaces: 1,
            hasBalcony: true,
          },
        },
      },
      commercial: {
        summary: 'Commercial Unit',
        value: {
          organizationId: '123e4567-e89b-12d3-a456-426614170000',
          propertyId: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Office 205',
          description: 'Modern office space',
          floor: '2',
          type: 'OFFICE',
          rentPrice: 2500,
          rentCurrency: 'USD',
          totalArea: 120,
          features: {
            loadingDock: false,
            ceilingHeight: 3.5,
            hasEletricalThreePhase: true,
            parkingSpaces: 2,
          },
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Unit successfully created',
    type: UnitResponseDto,
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614175000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        propertyId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Apartment 101',
        description: 'Spacious 2-bedroom apartment',
        floor: '1',
        type: 'RESIDENTIAL',
        currentStatus: 'AVAILABLE',
        rentPrice: 1500,
        rentCurrency: 'USD',
        totalArea: 85.5,
        bedrooms: 2,
        bathrooms: 2,
        features: {
          furnished: true,
          petsAllowed: false,
          parkingSpaces: 1,
          hasBalcony: true,
        },
        isActive: true,
        createdAt: '2025-12-20T10:00:00Z',
        updatedAt: '2025-12-20T10:00:00Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
    schema: {
      example: {
        statusCode: 400,
        message: [
          'name should not be empty',
          'type must be a valid enum value',
          'rentPrice must be a number',
        ],
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async create(
    @Body() dto: CreateUnitDto,
    @GetUser('organizationId') organizationId: string,
  ): Promise<UnitResponseDto> {
    return this.createUnitUseCase.execute({ ...dto, organizationId });
  }

  @Get(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a unit by ID',
    description: 'Retrieves detailed information about a specific unit.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Unit details',
    type: UnitResponseDto,
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614175000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        propertyId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Apartment 101',
        description: 'Spacious 2-bedroom apartment',
        floor: '1',
        type: 'RESIDENTIAL',
        currentStatus: 'AVAILABLE',
        rentPrice: 1500,
        rentCurrency: 'USD',
        totalArea: 85.5,
        bedrooms: 2,
        bathrooms: 2,
        features: {
          furnished: true,
          petsAllowed: false,
          parkingSpaces: 1,
          hasBalcony: true,
        },
        isActive: true,
        createdAt: '2025-12-20T10:00:00Z',
        updatedAt: '2025-12-20T10:00:00Z',
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Unit with ID 123e4567-e89b-12d3-a456-426614175000 not found',
        error: 'Not Found',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('organizationId') organizationId: string,
  ): Promise<UnitResponseDto> {
    return this.getUnitByIdUseCase.execute(id, organizationId);
  }

  @Get('property/:propertyId')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all units for a property with pagination',
    description:
      'Retrieves a paginated list of units belonging to a specific property. Supports filtering by search term, type, and status.',
  })
  @ApiParam({
    name: 'propertyId',
    description: 'Property UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of units',
    schema: {
      example: {
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614175000',
            organizationId: '123e4567-e89b-12d3-a456-426614170000',
            propertyId: '123e4567-e89b-12d3-a456-426614174000',
            name: 'Apartment 101',
            description: 'Spacious 2-bedroom apartment',
            floor: '1',
            type: 'RESIDENTIAL',
            currentStatus: 'AVAILABLE',
            rentPrice: 1500,
            rentCurrency: 'USD',
            totalArea: 85.5,
            bedrooms: 2,
            bathrooms: 2,
            features: {
              furnished: true,
              petsAllowed: false,
              parkingSpaces: 1,
              hasBalcony: true,
            },
            isActive: true,
            createdAt: '2025-12-20T10:00:00Z',
            updatedAt: '2025-12-20T10:00:00Z',
          },
          {
            id: '123e4567-e89b-12d3-a456-426614175001',
            organizationId: '123e4567-e89b-12d3-a456-426614170000',
            propertyId: '123e4567-e89b-12d3-a456-426614174000',
            name: 'Office 205',
            description: 'Modern office space',
            floor: '2',
            type: 'OFFICE',
            currentStatus: 'OCCUPIED',
            rentPrice: 2500,
            rentCurrency: 'USD',
            totalArea: 120,
            bedrooms: null,
            bathrooms: null,
            features: {
              loadingDock: false,
              ceilingHeight: 3.5,
              hasEletricalThreePhase: true,
              parkingSpaces: 2,
            },
            isActive: true,
            createdAt: '2025-12-20T11:00:00Z',
            updatedAt: '2025-12-20T11:00:00Z',
          },
        ],
        total: 25,
        page: 1,
        limit: 10,
        totalPages: 3,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async findByProperty(
    @Param('propertyId', ParseUUIDPipe) propertyId: string,
    @Query() query: QueryUnitsDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.listPropertyUnitsUseCase.execute(propertyId, organizationId, query);
  }

  @Patch(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a unit',
    description:
      'Updates unit information. All fields are optional in the update payload.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  @ApiBody({
    type: UpdateUnitDto,
    description: 'Updated unit data (all fields optional)',
    examples: {
      updateName: {
        summary: 'Update only name',
        value: {
          name: 'Apartment 101A',
        },
      },
      updateMultiple: {
        summary: 'Update multiple fields',
        value: {
          name: 'Apartment 101A',
          description: 'Renovated 2-bedroom apartment',
          rentPrice: 1700,
          currentStatus: 'OCCUPIED',
        },
      },
      updateFeatures: {
        summary: 'Update features',
        value: {
          features: {
            furnished: true,
            petsAllowed: true,
            parkingSpaces: 2,
            hasBalcony: true,
            hasGarden: true,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Unit successfully updated',
    type: UnitResponseDto,
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614175000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        propertyId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Apartment 101A',
        description: 'Renovated 2-bedroom apartment',
        floor: '1',
        type: 'RESIDENTIAL',
        currentStatus: 'OCCUPIED',
        rentPrice: 1700,
        rentCurrency: 'USD',
        totalArea: 85.5,
        bedrooms: 2,
        bathrooms: 2,
        features: {
          furnished: true,
          petsAllowed: false,
          parkingSpaces: 1,
          hasBalcony: true,
        },
        isActive: true,
        createdAt: '2025-12-20T10:00:00Z',
        updatedAt: '2025-12-20T14:30:00Z',
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUnitDto,
    @GetUser('organizationId') organizationId: string,
  ): Promise<UnitResponseDto> {
    return this.updateUnitUseCase.execute(id, dto, organizationId);
  }

  @Delete(':id')
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a unit',
    description: 'Soft deletes a unit from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Unit successfully deleted',
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Unit with ID 123e4567-e89b-12d3-a456-426614175000 not found',
        error: 'Not Found',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('organizationId') organizationId: string,
  ): Promise<void> {
    await this.deleteUnitUseCase.execute(id, organizationId);
  }

  @Patch(':id/status')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Change unit status',
    description:
      'Updates the status of a unit and records the change in history. Requires authentication.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  @ApiBody({
    type: ChangeUnitStatusDto,
    description: 'New status data',
    examples: {
      occupy: {
        summary: 'Mark as occupied',
        value: {
          status: 'OCCUPIED',
          notes: 'Unit rented to new tenant',
        },
      },
      maintenance: {
        summary: 'Set to maintenance',
        value: {
          status: 'MAINTENANCE',
          notes: 'Plumbing repair needed',
        },
      },
      available: {
        summary: 'Mark as available',
        value: {
          status: 'AVAILABLE',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Status successfully changed',
    type: UnitResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid status value',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeUnitStatusDto,
    @GetUser() user: User,
  ): Promise<UnitResponseDto> {
    return this.changeUnitStatusUseCase.execute(
      id,
      user.organizationId,
      user.id,
      dto,
    );
  }

  @Get(':id/status/history')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get unit status history',
    description:
      'Retrieves the complete history of status changes for a specific unit.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614175000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Status history retrieved successfully',
    schema: {
      example: [
        {
          id: '456e7890-e89b-12d3-a456-426614176000',
          unitId: '123e4567-e89b-12d3-a456-426614175000',
          status: 'OCCUPIED',
          previousStatus: 'AVAILABLE',
          changedBy: '789e0123-e89b-12d3-a456-426614170001',
          changedAt: '2025-12-20T10:00:00Z',
          notes: 'Unit rented to new tenant',
        },
        {
          id: '456e7890-e89b-12d3-a456-426614176001',
          unitId: '123e4567-e89b-12d3-a456-426614175000',
          status: 'AVAILABLE',
          previousStatus: 'MAINTENANCE',
          changedBy: '789e0123-e89b-12d3-a456-426614170001',
          changedAt: '2025-12-15T14:00:00Z',
          notes: 'Maintenance completed',
        },
      ],
    },
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  async getStatusHistory(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.getUnitStatusHistoryUseCase.execute(id, organizationId);
  }

  // Image endpoints
  @Post(':id/images')
  @Auth()
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload image to unit' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        isPrimary: { type: 'boolean', default: false },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Image uploaded successfully' })
  @ApiBadRequestResponse({ description: 'Invalid file or limit exceeded' })
  async uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('isPrimary', new ParseBoolPipe({ optional: true }))
    isPrimary: boolean = false,
    @GetUser() user: User,
  ) {
    return this.uploadUnitImageUseCase.execute(
      id,
      user.organizationId,
      user.id,
      file,
      isPrimary,
    );
  }

  @Delete(':id/images/:imageId')
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a unit image' })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
  })
  @ApiParam({
    name: 'imageId',
    description: 'Image UUID',
    type: String,
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Image deleted successfully',
  })
  async deleteImage(
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    await this.deleteUnitImageUseCase.execute(imageId, organizationId);
  }

  @Patch(':id/images/:imageId/primary')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set image as primary' })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
  })
  @ApiParam({
    name: 'imageId',
    description: 'Image UUID',
    type: String,
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Image marked as primary' })
  async setPrimaryImage(
    @Param('id', ParseUUIDPipe) unitId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.setPrimaryUnitImageUseCase.execute(
      unitId,
      imageId,
      organizationId,
    );
  }

  @Patch(':id/images/reorder')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder unit images' })
  @ApiParam({
    name: 'id',
    description: 'Unit UUID',
    type: String,
  })
  @ApiBody({ type: ReorderImagesDto })
  @ApiResponse({ status: HttpStatus.OK, description: 'Images reordered' })
  async reorderImages(
    @Param('id', ParseUUIDPipe) unitId: string,
    @Body() dto: ReorderImagesDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.reorderUnitImagesUseCase.execute(
      unitId,
      organizationId,
      dto.imageIds,
    );
  }
}
