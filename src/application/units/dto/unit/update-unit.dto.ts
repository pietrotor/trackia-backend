import { PartialType } from '@nestjs/swagger';
import { CreateUnitDto } from './create-unit.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UnitStatus } from '@domain/units/entities/unit.entity';

export class UpdateUnitDto extends PartialType(CreateUnitDto) {
  @ApiPropertyOptional({
    description: 'Current status of the unit',
    enum: UnitStatus,
    example: UnitStatus.AVAILABLE,
  })
  @IsEnum(UnitStatus)
  @IsOptional()
  currentStatus?: UnitStatus;
}
