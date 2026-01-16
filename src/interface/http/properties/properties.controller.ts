import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  ParseUUIDPipe,
  HttpStatus,
  HttpCode,
  Query,
  UseInterceptors,
  UploadedFile,
  Patch,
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

import { CreatePropertyUseCase } from '@application/properties/use-cases/create-property.use-case';
import { UpdatePropertyUseCase } from '@application/properties/use-cases/update-property.use-case';
import { DeletePropertyUseCase } from '@application/properties/use-cases/delete-property.use-case';
import { GetPropertyUseCase } from '@application/properties/use-cases/get-property.use-case';
import { GetPropertiesUseCase } from '@application/properties/use-cases/get-properties.use-case';
import { UploadPropertyImageUseCase } from '@application/properties/use-cases/upload-property-image.use-case';
import { DeletePropertyImageUseCase } from '@application/properties/use-cases/delete-property-image.use-case';
import { SetPrimaryPropertyImageUseCase } from '@application/properties/use-cases/set-primary-property-image.use-case';
import { ReorderPropertyImagesUseCase } from '@application/properties/use-cases/reorder-property-images.use-case';
import { CreatePropertyDto } from '@application/properties/dto/create-property.dto';
import { UpdatePropertyDto } from '@application/properties/dto/update-property.dto';
import { QueryPropertiesDto } from '@application/properties/dto/query-properties.dto';
import { ReorderImagesDto } from '@application/properties/dto/reorder-images.dto';
import { Auth, GetUser } from '@interface/http/common';
import { User } from '@domain/user';

@ApiTags('Properties')
@Controller('properties')
export class PropertiesController {
  constructor(
    private readonly createPropertyUseCase: CreatePropertyUseCase,
    private readonly updatePropertyUseCase: UpdatePropertyUseCase,
    private readonly deletePropertyUseCase: DeletePropertyUseCase,
    private readonly getPropertyUseCase: GetPropertyUseCase,
    private readonly getPropertiesUseCase: GetPropertiesUseCase,
    private readonly uploadPropertyImageUseCase: UploadPropertyImageUseCase,
    private readonly deletePropertyImageUseCase: DeletePropertyImageUseCase,
    private readonly setPrimaryPropertyImageUseCase: SetPrimaryPropertyImageUseCase,
    private readonly reorderPropertyImagesUseCase: ReorderPropertyImagesUseCase,
  ) {}

  @Post()
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new property',
    description:
      'Creates a new property with location details. Requires authentication.',
  })
  @ApiBody({
    type: CreatePropertyDto,
    description: 'Property data',
    examples: {
      residential: {
        summary: 'Residential Building',
        value: {
          name: 'Trump Towers',
          description: 'Luxury residential building in downtown',
          city: 'Buenos Aires',
          country: 'Argentina',
          address: 'Av. Principal 123',
          latitude: -17.516589,
          longitude: -6.81938,
          type: 'RESIDENTIAL_BUILDING',
          isActive: true,
        },
      },
      office: {
        summary: 'Office Building',
        value: {
          name: 'Tech Hub Center',
          description: 'Modern office space with coworking areas',
          city: 'Santa Cruz',
          country: 'Bolivia',
          address: 'Calle Comercio 456',
          latitude: -17.783298,
          longitude: -63.182127,
          type: 'OFFICE_BUILDING',
          isActive: true,
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Property successfully created',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        name: 'Trump Towers',
        description: 'Luxury residential building in downtown',
        city: 'Buenos Aires',
        country: 'Argentina',
        address: 'Av. Principal 123',
        latitude: -17.516589,
        longitude: -6.81938,
        type: 'RESIDENTIAL_BUILDING',
        currentStatus: 'AVAILABLE',
        isActive: true,
        deleted: false,
        createdAt: '2025-11-15T12:00:00Z',
        updatedAt: '2025-11-15T12:00:00Z',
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
        ],
        error: 'Bad Request',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  create(
    @Body() createPropertyDto: CreatePropertyDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.createPropertyUseCase.execute(
      createPropertyDto,
      organizationId,
    );
  }

  @Get()
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all properties with pagination and filters',
    description:
      "Retrieves a paginated list of properties for the authenticated user's organization. Supports filtering by search term and property type.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of properties with images',
    schema: {
      example: {
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614174000',
            organizationId: '123e4567-e89b-12d3-a456-426614170000',
            name: 'Trump Towers',
            description: 'Luxury residential building',
            city: 'Buenos Aires',
            country: 'Argentina',
            address: 'Av. Principal 123',
            latitude: -17.516589,
            longitude: -6.81938,
            type: 'RESIDENTIAL_BUILDING',
            isActive: true,
            deleted: false,
            createdAt: '2025-11-15T12:00:00Z',
            updatedAt: '2025-11-15T12:00:00Z',
            images: [
              {
                id: 'img-uuid-1',
                propertyId: '123e4567-e89b-12d3-a456-426614174000',
                url: 'https://domu-images.s3.us-east-1.amazonaws.com/org/properties/prop/img1.jpg',
                filename: 'front-view.jpg',
                mimeType: 'image/jpeg',
                sizeBytes: 1024000,
                width: 1920,
                height: 1080,
                displayOrder: 0,
                isPrimary: true,
                createdAt: '2025-11-15T12:00:00Z',
                updatedAt: '2025-11-15T12:00:00Z',
              },
            ],
          },
          {
            id: '123e4567-e89b-12d3-a456-426614174001',
            organizationId: '123e4567-e89b-12d3-a456-426614170000',
            name: 'Tech Hub Center',
            description: 'Modern office space',
            city: 'Santa Cruz',
            country: 'Bolivia',
            address: 'Calle Comercio 456',
            latitude: -17.783298,
            longitude: -63.182127,
            type: 'OFFICE_BUILDING',
            isActive: true,
            deleted: false,
            createdAt: '2025-11-15T13:00:00Z',
            updatedAt: '2025-11-15T13:00:00Z',
            images: [],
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
  findAll(
    @Query() query: QueryPropertiesDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.getPropertiesUseCase.execute(organizationId, query);
  }

  @Get(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a property by ID',
    description: 'Retrieves detailed information about a specific property.',
  })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Property details with images',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        name: 'Trump Towers',
        description: 'Luxury residential building in downtown',
        city: 'Buenos Aires',
        country: 'Argentina',
        address: 'Av. Principal 123',
        latitude: -17.516589,
        longitude: -6.81938,
        type: 'RESIDENTIAL_BUILDING',
        isActive: true,
        deleted: false,
        createdAt: '2025-11-15T12:00:00Z',
        updatedAt: '2025-11-15T12:00:00Z',
        images: [
          {
            id: 'img-uuid-1',
            propertyId: '123e4567-e89b-12d3-a456-426614174000',
            url: 'https://domu-images.s3.us-east-1.amazonaws.com/org/properties/prop/img1.jpg',
            filename: 'front-view.jpg',
            mimeType: 'image/jpeg',
            sizeBytes: 1024000,
            width: 1920,
            height: 1080,
            displayOrder: 0,
            isPrimary: true,
            createdAt: '2025-11-15T12:00:00Z',
            updatedAt: '2025-11-15T12:00:00Z',
          },
          {
            id: 'img-uuid-2',
            propertyId: '123e4567-e89b-12d3-a456-426614174000',
            url: 'https://domu-images.s3.us-east-1.amazonaws.com/org/properties/prop/img2.jpg',
            filename: 'lobby.jpg',
            mimeType: 'image/jpeg',
            sizeBytes: 856000,
            width: 1920,
            height: 1080,
            displayOrder: 1,
            isPrimary: false,
            createdAt: '2025-11-15T12:10:00Z',
            updatedAt: '2025-11-15T12:10:00Z',
          },
        ],
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Property not found',
    schema: {
      example: {
        statusCode: 404,
        message:
          "Property with identifier '123e4567-e89b-12d3-a456-426614174000' not found",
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
    return this.getPropertyUseCase.execute(id, organizationId);
  }

  @Put(':id')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a property',
    description:
      'Updates property information. All fields are optional in the update payload.',
  })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: UpdatePropertyDto,
    description: 'Updated property data (all fields optional)',
    examples: {
      updateName: {
        summary: 'Update only name',
        value: {
          name: 'Trump Towers Premium',
        },
      },
      updateMultiple: {
        summary: 'Update multiple fields',
        value: {
          name: 'Trump Towers Premium',
          description: 'Updated luxury residential building',
          isActive: false,
        },
      },
      updateLocation: {
        summary: 'Update location',
        value: {
          address: 'New Address 789',
          latitude: -17.52,
          longitude: -6.82,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Property successfully updated',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        organizationId: '123e4567-e89b-12d3-a456-426614170000',
        name: 'Trump Towers Premium',
        description: 'Updated luxury residential building',
        city: 'Buenos Aires',
        country: 'Argentina',
        address: 'Av. Principal 123',
        latitude: -17.516589,
        longitude: -6.81938,
        type: 'RESIDENTIAL_BUILDING',
        currentStatus: 'AVAILABLE',
        isActive: false,
        deleted: false,
        createdAt: '2025-11-15T12:00:00Z',
        updatedAt: '2025-11-15T14:30:00Z',
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Property not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authentication token',
  })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePropertyDto: UpdatePropertyDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.updatePropertyUseCase.execute(
      id,
      updatePropertyDto,
      organizationId,
    );
  }

  @Delete(':id')
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a property',
    description: 'Permanently deletes a property from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Property successfully deleted',
  })
  @ApiNotFoundResponse({
    description: 'Property not found',
    schema: {
      example: {
        statusCode: 404,
        message:
          "Property with identifier '123e4567-e89b-12d3-a456-426614174000' not found",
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
    return this.deletePropertyUseCase.execute(id, organizationId);
  }

  // Image endpoints
  @Post(':id/images')
  @Auth()
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload image to property' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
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
    return this.uploadPropertyImageUseCase.execute(
      id,
      user.organizationId,
      user.id,
      file,
      isPrimary,
    );
  }

  @Get(':id/images')
  @Auth()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a property image' })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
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
    await this.deletePropertyImageUseCase.execute(imageId, organizationId);
  }

  @Patch(':id/images/:imageId/primary')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set image as primary' })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    type: String,
  })
  @ApiParam({
    name: 'imageId',
    description: 'Image UUID',
    type: String,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image marked as primary',
  })
  async setPrimaryImage(
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.setPrimaryPropertyImageUseCase.execute(
      propertyId,
      imageId,
      organizationId,
    );
  }

  @Patch(':id/images/reorder')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder property images' })
  @ApiParam({
    name: 'id',
    description: 'Property UUID',
    type: String,
  })
  @ApiBody({ type: ReorderImagesDto })
  @ApiResponse({ status: HttpStatus.OK, description: 'Images reordered' })
  async reorderImages(
    @Param('id', ParseUUIDPipe) propertyId: string,
    @Body() dto: ReorderImagesDto,
    @GetUser('organizationId') organizationId: string,
  ) {
    return this.reorderPropertyImagesUseCase.execute(
      propertyId,
      organizationId,
      dto.imageIds,
    );
  }
}
