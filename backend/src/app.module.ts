import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { TigerModule } from './modules/tiger/tiger.module';
import { ApplicationModule } from './modules/application/application.module';
import { AttachmentModule } from './modules/attachment/attachment.module';
import { GpsModule } from './modules/gps/gps.module';
import { MailModule } from './modules/mail/mail.module';
import { MinioModule } from './modules/minio/minio.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'south_china_tiger',
      password: 'tiger123456',
      database: 'south_china_tiger',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
      logging: false,
    }),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    UserModule,
    TigerModule,
    ApplicationModule,
    AttachmentModule,
    GpsModule,
    MailModule,
    MinioModule,
  ],
})
export class AppModule {}
