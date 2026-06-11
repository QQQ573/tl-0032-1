import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsUUID, IsString } from 'class-validator';

export class CreateGpsTrackDto {
  @ApiProperty({ description: '调运申请ID' })
  @IsUUID()
  applicationId: string;

  @ApiProperty({ description: '纬度', example: 23.1291 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ description: '经度', example: 113.2644 })
  @IsNumber()
  longitude: number;

  @ApiProperty({ description: '海拔（米）', required: false })
  @IsOptional()
  @IsNumber()
  altitude?: number;

  @ApiProperty({ description: '速度（km/h）', required: false })
  @IsOptional()
  @IsNumber()
  speed?: number;

  @ApiProperty({ description: '方向（度）', required: false })
  @IsOptional()
  @IsNumber()
  heading?: number;

  @ApiProperty({ description: '卫星数量', required: false })
  @IsOptional()
  @IsNumber()
  satelliteCount?: number;

  @ApiProperty({ description: '原始GPS数据', required: false })
  @IsOptional()
  @IsString()
  rawData?: string;
}
