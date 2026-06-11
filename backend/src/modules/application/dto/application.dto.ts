import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString, IsNotEmpty, IsOptional, IsDateString, IsNumber } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ description: '老虎ID' })
  @IsUUID()
  @IsNotEmpty()
  tigerId: string;

  @ApiProperty({ description: '转出园' })
  @IsString()
  @IsNotEmpty()
  sourceZoo: string;

  @ApiProperty({ description: '转入园' })
  @IsString()
  @IsNotEmpty()
  targetZoo: string;

  @ApiProperty({ description: '预计出发日期', required: false })
  @IsOptional()
  @IsDateString()
  estimatedDepartureDate?: string;

  @ApiProperty({ description: '预计到达日期', required: false })
  @IsOptional()
  @IsDateString()
  estimatedArrivalDate?: string;

  @ApiProperty({ description: '调运目的', required: false })
  @IsOptional()
  @IsString()
  purpose?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateApplicationDto {
  @ApiProperty({ description: '预计出发日期', required: false })
  @IsOptional()
  @IsDateString()
  estimatedDepartureDate?: string;

  @ApiProperty({ description: '预计到达日期', required: false })
  @IsOptional()
  @IsDateString()
  estimatedArrivalDate?: string;

  @ApiProperty({ description: '运输车辆', required: false })
  @IsOptional()
  @IsString()
  transportVehicle?: string;

  @ApiProperty({ description: '运输人员', required: false })
  @IsOptional()
  @IsString()
  transporter?: string;

  @ApiProperty({ description: '调运目的', required: false })
  @IsOptional()
  @IsString()
  purpose?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class QuarantineApprovalDto {
  @ApiProperty({ description: '版本号（乐观锁）' })
  @IsNumber()
  @IsNotEmpty()
  version: number;

  @ApiProperty({ description: '检疫报告' })
  @IsString()
  @IsNotEmpty()
  quarantineReport: string;

  @ApiProperty({ description: '是否通过检疫', default: true })
  @IsOptional()
  passed?: boolean;
}

export class ApproveDto {
  @ApiProperty({ description: '版本号（乐观锁）' })
  @IsNumber()
  @IsNotEmpty()
  version: number;

  @ApiProperty({ description: '审批意见', required: false })
  @IsOptional()
  @IsString()
  approvalComment?: string;
}

export class RejectDto {
  @ApiProperty({ description: '版本号（乐观锁）' })
  @IsNumber()
  @IsNotEmpty()
  version: number;

  @ApiProperty({ description: '驳回原因' })
  @IsString()
  @IsNotEmpty()
  rejectReason: string;
}
