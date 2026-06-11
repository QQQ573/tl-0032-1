import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ApplicationService } from './application.service';
import { Application } from './application.entity';
import { ApplicationStatus } from './application-status.enum';
import {
  CreateApplicationDto,
  UpdateApplicationDto,
  QuarantineApprovalDto,
  ApproveDto,
  RejectDto,
} from './dto/application.dto';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/user-role.enum';

@ApiTags('调运申请')
@Controller('applications')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Get()
  @ApiOperation({ summary: '获取调运申请列表' })
  @ApiQuery({ name: 'status', enum: ApplicationStatus, required: false })
  @ApiQuery({ name: 'tigerId', required: false })
  async findAll(
    @Query('status') status?: ApplicationStatus,
    @Query('tigerId') tigerId?: string,
  ): Promise<Application[]> {
    return this.applicationService.findAll(status, tigerId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取调运申请详情' })
  async findById(@Param('id') id: string): Promise<Application> {
    return this.applicationService.findById(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '创建调运申请（草稿）' })
  async create(
    @Body() createDto: CreateApplicationDto,
    @Request() req,
  ): Promise<Application> {
    return this.applicationService.create(createDto, req.user.userId, req.user.name);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '更新调运申请（仅草稿状态）' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateApplicationDto,
  ): Promise<Application> {
    return this.applicationService.update(id, updateDto);
  }

  @Post(':id/submit')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '提交检疫（草稿→待检疫）' })
  async submitForQuarantine(@Param('id') id: string): Promise<Application> {
    return this.applicationService.submitForQuarantine(id);
  }

  @Post(':id/quarantine')
  @Roles(UserRole.VET)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '检疫审批（待检疫→待审批/驳回）' })
  async quarantineApproval(
    @Param('id') id: string,
    @Body() dto: QuarantineApprovalDto,
    @Request() req,
  ): Promise<Application> {
    return this.applicationService.quarantineApproval(id, dto, req.user.userId);
  }

  @Post(':id/approve')
  @Roles(UserRole.APPROVER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '审批通过（待审批→运输中）' })
  async approve(
    @Param('id') id: string,
    @Body() dto: ApproveDto,
    @Request() req,
  ): Promise<Application> {
    return this.applicationService.approve(id, dto, req.user.userId);
  }

  @Post(':id/reject')
  @Roles(UserRole.VET, UserRole.APPROVER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '驳回申请' })
  async reject(
    @Param('id') id: string,
    @Body() dto: RejectDto,
  ): Promise<Application> {
    return this.applicationService.reject(id, dto);
  }

  @Post(':id/complete')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '完成调运（运输中→已完成）' })
  async complete(@Param('id') id: string): Promise<Application> {
    return this.applicationService.complete(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '删除申请（仅草稿或驳回状态）' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.applicationService.delete(id);
  }
}
