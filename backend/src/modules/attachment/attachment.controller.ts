import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AttachmentService } from './attachment.service';
import { Attachment } from './attachment.entity';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../user/user-role.enum';

@ApiTags('附件管理')
@Controller('attachments')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AttachmentController {
  constructor(private readonly attachmentService: AttachmentService) {}

  @Get()
  @ApiOperation({ summary: '获取申请的附件列表' })
  async findByApplicationId(
    @Query('applicationId') applicationId: string,
  ): Promise<any[]> {
    return this.attachmentService.findByApplicationId(applicationId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: '获取附件下载链接（带签名）' })
  async getDownloadUrl(@Param('id') id: string): Promise<{ url: string }> {
    return this.attachmentService.getDownloadUrl(id);
  }

  @Post(':applicationId/upload')
  @Roles(UserRole.ADMIN, UserRole.VET)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        category: {
          type: 'string',
        },
      },
    },
  })
  @ApiOperation({ summary: '上传附件' })
  async uploadAttachment(
    @Param('applicationId') applicationId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('category') category: string,
    @Request() req,
  ): Promise<Attachment> {
    return this.attachmentService.uploadAttachment(
      applicationId,
      file,
      req.user.userId,
      category,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '删除附件' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.attachmentService.delete(id);
  }
}
