import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { GpsService } from './gps.service';
import { GpsTrack } from './gps-track.entity';
import { CreateGpsTrackDto } from './dto/create-gps-track.dto';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/user-role.enum';

@ApiTags('GPS轨迹')
@Controller('gps')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class GpsController {
  constructor(private readonly gpsService: GpsService) {}

  @Post('track')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '录入GPS轨迹点' })
  async create(@Body() dto: CreateGpsTrackDto): Promise<GpsTrack> {
    return this.gpsService.create(dto);
  }

  @Get(':applicationId/tracks')
  @ApiOperation({ summary: '获取申请的GPS轨迹列表' })
  async findByApplicationId(
    @Param('applicationId') applicationId: string,
    @Query('limit') limit?: number,
  ): Promise<GpsTrack[]> {
    return this.gpsService.findByApplicationId(applicationId, limit);
  }

  @Get(':applicationId/latest')
  @ApiOperation({ summary: '获取最新GPS轨迹点' })
  async getLatest(@Param('applicationId') applicationId: string): Promise<GpsTrack | null> {
    return this.gpsService.getLatest(applicationId);
  }

  @Post(':applicationId/mock')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '模拟生成GPS轨迹点（Mock接口）' })
  async mockGpsTrack(@Param('applicationId') applicationId: string): Promise<GpsTrack> {
    return this.gpsService.mockGpsTrack(applicationId);
  }
}
