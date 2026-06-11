import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GpsTrack } from './gps-track.entity';
import { GpsService } from './gps.service';
import { GpsController } from './gps.controller';
import { GpsAlertService } from './gps-alert.service';
import { ApplicationModule } from '../application/application.module';
import { Application } from '../application/application.entity';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([GpsTrack, Application]),
    ApplicationModule,
    MailModule,
  ],
  providers: [GpsService, GpsAlertService],
  controllers: [GpsController],
  exports: [GpsService],
})
export class GpsModule {}
