import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UnitStatus } from '@domain/units/entities/unit.entity';

export class ChangeUnitStatusDto {
  @ApiProperty({
    enum: UnitStatus,
    description: 'New status for the unit',
    example: UnitStatus.OCCUPIED,
  })
  @IsEnum(UnitStatus)
  status: UnitStatus;

  @ApiPropertyOptional({
    description: 'Optional notes about the status change',
    example: 'Unit rented to new tenant',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
