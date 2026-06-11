import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from './attachment.entity';
import { MinioService } from '../minio/minio.service';
import { ApplicationService } from '../application/application.service';

@Injectable()
export class AttachmentService {
  constructor(
    @InjectRepository(Attachment)
    private attachmentRepository: Repository<Attachment>,
    private minioService: MinioService,
    private applicationService: ApplicationService,
  ) {}

  async findByApplicationId(applicationId: string): Promise<Attachment[]> {
    const attachments = await this.attachmentRepository.find({
      where: { applicationId },
      order: { createdAt: 'DESC' },
    });

    const result = [];
    for (const att of attachments) {
      const downloadUrl = await this.minioService.getPresignedDownloadUrl(att.objectKey);
      result.push({
        ...att,
        downloadUrl,
      });
    }
    return result;
  }

  async findById(id: string): Promise<Attachment> {
    const attachment = await this.attachmentRepository.findOne({ where: { id } });
    if (!attachment) {
      throw new NotFoundException('附件不存在');
    }
    return attachment;
  }

  async uploadAttachment(
    applicationId: string,
    file: Express.Multer.File,
    uploadedBy: string,
    category?: string,
  ): Promise<Attachment> {
    const application = await this.applicationService.findById(applicationId);
    if (!application) {
      throw new BadRequestException('申请不存在');
    }

    const objectKey = this.minioService.generateObjectKey(applicationId, file.originalname);

    await this.minioService.uploadBuffer(
      objectKey,
      file.buffer,
      file.size,
      file.mimetype,
    );

    const attachment = this.attachmentRepository.create({
      applicationId,
      fileName: file.filename || objectKey.split('/').pop(),
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      bucketName: this.minioService.getBucketName(),
      objectKey,
      uploadedBy,
      category,
    });

    return this.attachmentRepository.save(attachment);
  }

  async getDownloadUrl(id: string): Promise<{ url: string }> {
    const attachment = await this.findById(id);
    const url = await this.minioService.getPresignedDownloadUrl(attachment.objectKey);
    return { url };
  }

  async delete(id: string): Promise<void> {
    const attachment = await this.findById(id);
    await this.minioService.deleteFile(attachment.objectKey);
    await this.attachmentRepository.delete(id);
  }
}
