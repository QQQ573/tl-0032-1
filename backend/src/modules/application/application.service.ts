import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { Application } from './application.entity';
import { ApplicationStatus, StatusTransition } from './application-status.enum';
import {
  CreateApplicationDto,
  UpdateApplicationDto,
  QuarantineApprovalDto,
  ApproveDto,
  RejectDto,
} from './dto/application.dto';
import { TigerService } from '../tiger/tiger.service';
import { TigerStatus } from '../tiger/tiger.entity';

const ACTIVE_STATUSES = [
  ApplicationStatus.DRAFT,
  ApplicationStatus.PENDING_QUARANTINE,
  ApplicationStatus.PENDING_APPROVAL,
  ApplicationStatus.IN_TRANSIT,
];

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(Application)
    private applicationRepository: Repository<Application>,
    private tigerService: TigerService,
  ) {}

  async findAll(status?: ApplicationStatus, tigerId?: string): Promise<Application[]> {
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (tigerId) {
      where.tigerId = tigerId;
    }

    return this.applicationRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['tiger', 'submitter'],
    });
  }

  async findById(id: string): Promise<Application> {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['tiger', 'submitter'],
    });
    if (!application) {
      throw new NotFoundException('调运申请不存在');
    }
    return application;
  }

  async create(createDto: CreateApplicationDto, userId: string, userName: string): Promise<Application> {
    await this.tigerService.findById(createDto.tigerId);

    const hasActiveApplication = await this.applicationRepository.findOne({
      where: {
        tigerId: createDto.tigerId,
        status: In(ACTIVE_STATUSES),
      },
    });

    if (hasActiveApplication) {
      throw new ConflictException('该老虎存在进行中的调运申请，禁止重复提交');
    }

    const applicationNo = await this.generateApplicationNo();

    const application = this.applicationRepository.create({
      ...createDto,
      applicationNo,
      status: ApplicationStatus.DRAFT,
      submitterId: userId,
    });

    return this.applicationRepository.save(application);
  }

  async update(id: string, updateDto: UpdateApplicationDto): Promise<Application> {
    const application = await this.findById(id);

    if (application.status !== ApplicationStatus.DRAFT) {
      throw new BadRequestException('只有草稿状态的申请可以修改');
    }

    Object.assign(application, updateDto);
    return this.applicationRepository.save(application);
  }

  async submitForQuarantine(id: string): Promise<Application> {
    return this.transitionStatus(id, ApplicationStatus.PENDING_QUARANTINE);
  }

  async quarantineApproval(
    id: string,
    dto: QuarantineApprovalDto,
    vetId: string,
  ): Promise<Application> {
    const application = await this.findById(id);

    if (application.version !== dto.version) {
      throw new HttpException(
        {
          message: '数据版本冲突，请刷新后重试',
          currentVersion: application.version,
          status: application.status,
        },
        HttpStatus.CONFLICT,
      );
    }

    if (application.status !== ApplicationStatus.PENDING_QUARANTINE) {
      throw new BadRequestException('当前状态不允许进行检疫审批');
    }

    const targetStatus = dto.passed !== false
      ? ApplicationStatus.PENDING_APPROVAL
      : ApplicationStatus.REJECTED;

    application.quarantineReport = dto.quarantineReport;
    application.quarantineDate = new Date();
    application.vetId = vetId;

    if (dto.passed === false) {
      application.rejectReason = '检疫未通过';
    }

    application.status = targetStatus;

    try {
      return await this.applicationRepository.save(application);
    } catch (error) {
      if (error.message.includes('version')) {
        const latest = await this.findById(id);
        throw new HttpException(
          {
            message: '并发操作冲突，请刷新后重试',
            currentVersion: latest.version,
            status: latest.status,
          },
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  async approve(id: string, dto: ApproveDto, approverId: string): Promise<Application> {
    const application = await this.findById(id);

    if (application.version !== dto.version) {
      throw new HttpException(
        {
          message: '数据版本冲突，请刷新后重试',
          currentVersion: application.version,
          status: application.status,
        },
        HttpStatus.CONFLICT,
      );
    }

    if (application.status !== ApplicationStatus.PENDING_APPROVAL) {
      throw new BadRequestException('当前状态不允许审批');
    }

    application.status = ApplicationStatus.IN_TRANSIT;
    application.approverId = approverId;
    application.approvalComment = dto.approvalComment || '';
    application.approvalDate = new Date();
    application.actualDepartureDate = new Date();
    application.lastGpsUpdate = new Date();

    try {
      const result = await this.applicationRepository.save(application);
      await this.tigerService.updateStatus(application.tigerId, TigerStatus.IN_TRANSIT);
      return result;
    } catch (error) {
      if (error.message.includes('version')) {
        const latest = await this.findById(id);
        throw new HttpException(
          {
            message: '并发审批冲突，请刷新后重试',
            currentVersion: latest.version,
            status: latest.status,
          },
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  async reject(id: string, dto: RejectDto): Promise<Application> {
    const application = await this.findById(id);

    if (application.version !== dto.version) {
      throw new HttpException(
        {
          message: '数据版本冲突，请刷新后重试',
          currentVersion: application.version,
          status: application.status,
        },
        HttpStatus.CONFLICT,
      );
    }

    if (
      application.status !== ApplicationStatus.PENDING_QUARANTINE &&
      application.status !== ApplicationStatus.PENDING_APPROVAL
    ) {
      throw new BadRequestException('当前状态不允许驳回');
    }

    application.status = ApplicationStatus.REJECTED;
    application.rejectReason = dto.rejectReason;

    try {
      return await this.applicationRepository.save(application);
    } catch (error) {
      if (error.message.includes('version')) {
        const latest = await this.findById(id);
        throw new HttpException(
          {
            message: '并发操作冲突，请刷新后重试',
            currentVersion: latest.version,
            status: latest.status,
          },
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  async complete(id: string): Promise<Application> {
    const application = await this.findById(id);

    if (application.status !== ApplicationStatus.IN_TRANSIT) {
      throw new BadRequestException('只有运输中的申请可以完成');
    }

    application.status = ApplicationStatus.COMPLETED;
    application.actualArrivalDate = new Date();

    const result = await this.applicationRepository.save(application);
    await this.tigerService.updateStatus(application.tigerId, TigerStatus.HEALTHY);

    return result;
  }

  async delete(id: string): Promise<void> {
    const application = await this.findById(id);

    if (application.status !== ApplicationStatus.DRAFT && application.status !== ApplicationStatus.REJECTED) {
      throw new BadRequestException('只有草稿或已驳回的申请可以删除');
    }

    await this.applicationRepository.delete(id);
  }

  private async transitionStatus(id: string, targetStatus: ApplicationStatus): Promise<Application> {
    const application = await this.findById(id);

    const allowedTransitions = StatusTransition[application.status];
    if (!allowedTransitions.includes(targetStatus)) {
      throw new BadRequestException(
        `状态流转不允许: ${application.status} -> ${targetStatus}`,
      );
    }

    application.status = targetStatus;
    return this.applicationRepository.save(application);
  }

  private async generateApplicationNo(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    
    const latest = await this.applicationRepository
      .createQueryBuilder('app')
      .where('app.applicationNo LIKE :prefix', { prefix: `APP-${dateStr}%` })
      .orderBy('app.applicationNo', 'DESC')
      .getOne();

    let sequence = 1;
    if (latest) {
      const parts = latest.applicationNo.split('-');
      sequence = parseInt(parts[parts.length - 1], 10) + 1;
    }

    return `APP-${dateStr}-${sequence.toString().padStart(4, '0')}`;
  }

  async getInTransitApplications(): Promise<Application[]> {
    return this.applicationRepository.find({
      where: { status: ApplicationStatus.IN_TRANSIT },
    });
  }

  async updateLastGpsUpdate(applicationId: string): Promise<void> {
    await this.applicationRepository.update(applicationId, {
      lastGpsUpdate: new Date(),
    });
  }

  async markAlertSent(applicationId: string): Promise<void> {
    await this.applicationRepository.update(applicationId, {
      gpsAlertSent: true,
    });
  }
}
