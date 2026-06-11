import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, IsNull, Not } from 'typeorm';
import { Application } from '../application/application.entity';
import { ApplicationStatus } from '../application/application-status.enum';
import { MailService } from '../mail/mail.service';

@Injectable()
export class GpsAlertService {
  private readonly logger = new Logger(GpsAlertService.name);
  private readonly GPS_TIMEOUT_MINUTES = 30;

  constructor(
    @InjectRepository(Application)
    private applicationRepository: Repository<Application>,
    private mailService: MailService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async checkGpsTimeout() {
    this.logger.debug('Checking GPS timeout for in-transit applications...');

    const timeoutThreshold = new Date();
    timeoutThreshold.setMinutes(timeoutThreshold.getMinutes() - this.GPS_TIMEOUT_MINUTES);

    const timeoutApplications = await this.applicationRepository
      .createQueryBuilder('app')
      .leftJoinAndSelect('app.tiger', 'tiger')
      .where('app.status = :status', { status: ApplicationStatus.IN_TRANSIT })
      .andWhere('(app.lastGpsUpdate IS NULL OR app.lastGpsUpdate < :threshold)', {
        threshold: timeoutThreshold,
      })
      .andWhere('app.gpsAlertSent = :alertSent', { alertSent: false })
      .getMany();

    this.logger.debug(`Found ${timeoutApplications.length} applications with GPS timeout`);

    for (const app of timeoutApplications) {
      try {
        await this.mailService.sendGpsAlert(
          app.applicationNo,
          app.tiger?.name || '未知',
          app.lastGpsUpdate || app.actualDepartureDate,
        );

        await this.applicationRepository.update(app.id, {
          gpsAlertSent: true,
        });

        this.logger.warn(`GPS alert sent for application ${app.applicationNo}`);
      } catch (error) {
        this.logger.error(
          `Failed to send GPS alert for application ${app.applicationNo}: ${error.message}`,
        );
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async resetAlertStatus() {
    this.logger.debug('Resetting alert status for applications with recent GPS updates...');

    const recentThreshold = new Date();
    recentThreshold.setMinutes(recentThreshold.getMinutes() - this.GPS_TIMEOUT_MINUTES);

    const result = await this.applicationRepository
      .createQueryBuilder()
      .update(Application)
      .set({ gpsAlertSent: false })
      .where('status = :status', { status: ApplicationStatus.IN_TRANSIT })
      .andWhere('lastGpsUpdate >= :threshold', { threshold: recentThreshold })
      .andWhere('gpsAlertSent = true')
      .execute();

    if (result.affected > 0) {
      this.logger.debug(`Reset alert status for ${result.affected} applications`);
    }
  }
}
