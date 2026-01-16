import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { DocumentType } from '@domain/tenant/value-objects/document-type.vo';
import { ReferenceContactDto } from './reference-contact.dto';

export class CreateTenantDto {
  @ApiProperty({
    description: 'Tenant first name',
    example: 'Juan',
  })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({
    description: 'Tenant last name',
    example: 'Perez',
  })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    description: 'Document type',
    enum: DocumentType,
    example: DocumentType.IDENTITY_DOCUMENT,
  })
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @ApiProperty({
    description: 'Document number',
    example: '78965412',
  })
  @IsString()
  @IsNotEmpty()
  documentNumber: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+591 70000000',
  })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @ApiPropertyOptional({
    description: 'Date of birth (ISO 8601)',
    example: '1990-05-15',
  })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string | null;

  @ApiPropertyOptional({
    description: 'Nationality',
    example: 'Bolivia',
  })
  @IsOptional()
  @IsString()
  nationality?: string | null;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'juan.perez@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string | null;

  @ApiPropertyOptional({
    description: 'Reference contacts',
    type: [ReferenceContactDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReferenceContactDto)
  referenceContacts?: ReferenceContactDto[];

  @ApiPropertyOptional({
    description: 'Tax number (NIT)',
    example: '5496132012',
  })
  @IsOptional()
  @IsString()
  taxNumber?: string | null;

  @ApiPropertyOptional({
    description: 'Tax name',
    example: 'Servicios Perez SRL',
  })
  @IsOptional()
  @IsString()
  taxName?: string | null;

  @ApiPropertyOptional({
    description: 'Company name if applies',
    example: 'Inversiones Perez',
  })
  @IsOptional()
  @IsString()
  companyName?: string | null;

  @ApiPropertyOptional({
    description: 'City of residence',
    example: 'Santa Cruz',
  })
  @IsOptional()
  @IsString()
  city?: string | null;

  @ApiPropertyOptional({
    description: 'Country of residence',
    example: 'Bolivia',
  })
  @IsOptional()
  @IsString()
  country?: string | null;

  @ApiPropertyOptional({
    description: 'Additional address references',
    example: 'Entre la Av. Busch y Av. Beni',
  })
  @IsOptional()
  @IsString()
  referenceAddresLine?: string | null;

  @ApiPropertyOptional({
    description: 'Whether the tenant is active',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
