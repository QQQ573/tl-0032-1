import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GpsTrack } from './gps-track.entity';
import { CreateGpsTrackDto } from './dto/create-gps-track.dto';
import { ApplicationService } from '../application/application.service';
import { ApplicationStatus } from '../application/application-status.enum';

@Injectable()
export class GpsService {
  constructor(
    @InjectRepository(GpsTrack)
    private gpsTrackRepository: Repository<GpsTrack>,
    private applicationService: ApplicationService,
  ) {}

  async create(dto: CreateGpsTrackDto): Promise<GpsTrack> {
    const application = await this.applicationService.findById(dto.applicationId);
    
    if (application.status !== ApplicationStatus.IN_TRANSIT) {
      throw new BadRequestException('只有运输中的申请可以录入GPS轨迹');
    }

    const track = this.gpsTrackRepository.create(dto);
    const saved = await this.gpsTrackRepository.save(track);

    await this.applicationService.updateLastGpsUpdate(dto.applicationId);

    return saved;
  }

  async findByApplicationId(applicationId: string, limit = 100): Promise<GpsTrack[]> {
    return this.gpsTrackRepository.find({
      where: { applicationId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async getLatest(applicationId: string): Promise<GpsTrack | null> {
    return this.gpsTrackRepository.findOne({
      where: { applicationId },
      order: { timestamp: 'DESC' },
    });
  }

  async mockGpsTrack(applicationId: string): Promise<GpsTrack> {
    const application = await this.applicationService.findById(applicationId);
    
    if (application.status !== ApplicationStatus.IN_TRANSIT) {
      throw new BadRequestException('只有运输中的申请可以生成模拟GPS轨迹');
    }

    const baseLat = 23.1291;
    const baseLng = 113.2644;
    const randomLat = baseLat + (Math.random() - 0.5) * 2;
    const randomLng = baseLng + (Math.random() - 0.5) * 2;

    const mockDto: CreateGpsTrackDto = {
      applicationId,
      latitude: parseFloat(randomLat.toFixed(7)),
      longitude: parseFloat(randomLng.toFixed(7)),
      altitude: Math.floor(Math.random() * 500) + 50,
      speed: Math.floor(Math.random() * 80) + 20,
      heading: Math.floor(Math.random() * 360),
      satelliteCount: Math.floor(Math.random() * 10) + 5,
      rawData: JSON.stringify({ device: 'mock-gps-device', accuracy: 'high' }),
    };

    return this.create(mockDto);
  }
}
