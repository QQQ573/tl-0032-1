import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { TigerService } from './tiger.service';
import { Tiger } from './tiger.entity';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/user-role.enum';

@ApiTags('老虎管理')
@Controller('tigers')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class TigerController {
  constructor(private readonly tigerService: TigerService) {}

  @Get()
  @ApiOperation({ summary: '获取所有老虎列表' })
  async findAll(): Promise<Tiger[]> {
    return this.tigerService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单只老虎信息' })
  async findById(@Param('id') id: string): Promise<Tiger> {
    return this.tigerService.findById(id);
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '新增老虎档案' })
  async create(@Body() createTigerDto: any): Promise<Tiger> {
    return this.tigerService.create(createTigerDto);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @ApiOperation({ summary: '更新老虎信息' })
  async update(@Param('id') id: string, @Body() updateTigerDto: any): Promise<Tiger> {
    return this.tigerService.update(id, updateTigerDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '删除老虎档案' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.tigerService.remove(id);
  }
}
