import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private client: Minio.Client;
  private readonly logger = new Logger(MinioService.name);
  private readonly bucketName = 'tiger-attachments';

  async onModuleInit() {
    this.client = new Minio.Client({
      endPoint: 'localhost',
      port: 9000,
      useSSL: false,
      accessKey: 'minioadmin',
      secretKey: 'minioadmin123',
    });

    await this.ensureBucket();
  }

  private async ensureBucket(): Promise<void> {
    try {
      const exists = await this.client.bucketExists(this.bucketName);
      if (!exists) {
        await this.client.makeBucket(this.bucketName, 'us-east-1');
        this.logger.log(`Bucket ${this.bucketName} created`);
      }
    } catch (error) {
      this.logger.error(`Failed to ensure bucket: ${error.message}`);
    }
  }

  async uploadFile(
    objectKey: string,
    filePath: string,
    contentType?: string,
  ): Promise<void> {
    const metaData = contentType ? { 'Content-Type': contentType } : undefined;
    await this.client.fPutObject(this.bucketName, objectKey, filePath, metaData);
  }

  async uploadBuffer(
    objectKey: string,
    buffer: Buffer,
    size: number,
    contentType?: string,
  ): Promise<void> {
    const metaData = contentType ? { 'Content-Type': contentType } : undefined;
    await this.client.putObject(this.bucketName, objectKey, buffer, size, metaData);
  }

  async getPresignedDownloadUrl(objectKey: string, expiresInSeconds = 3600): Promise<string> {
    return this.client.presignedGetObject(
      this.bucketName,
      objectKey,
      expiresInSeconds,
    );
  }

  async deleteFile(objectKey: string): Promise<void> {
    await this.client.removeObject(this.bucketName, objectKey);
  }

  getBucketName(): string {
    return this.bucketName;
  }

  generateObjectKey(applicationId: string, originalName: string): string {
    const timestamp = Date.now();
    const ext = originalName.split('.').pop();
    return `applications/${applicationId}/${timestamp}-${Math.random().toString(36).substring(2, 10)}.${ext}`;
  }
}
