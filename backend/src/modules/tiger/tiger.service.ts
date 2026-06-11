import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tiger, TigerStatus } from './tiger.entity';

@Injectable()
export class TigerService {
  constructor(
    @InjectRepository(Tiger)
    private tigerRepository: Repository<Tiger>,
  ) {}

  async findAll(): Promise<Tiger[]> {
    return this.tigerRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Tiger> {
    const tiger = await this.tigerRepository.findOne({ where: { id, isActive: true } });
    if (!tiger) {
      throw new NotFoundException('老虎信息不存在');
    }
    return tiger;
  }

  async findByTigerId(tigerId: string): Promise<Tiger> {
    return this.tigerRepository.findOne({ where: { tigerId, isActive: true } });
  }

  async create(createTigerDto: Partial<Tiger>): Promise<Tiger> {
    const existing = await this.findByTigerId(createTigerDto.tigerId);
    if (existing) {
      throw new ConflictException('老虎编号已存在');
    }

    const tiger = this.tigerRepository.create(createTigerDto);
    return this.tigerRepository.save(tiger);
  }

  async update(id: string, updateTigerDto: Partial<Tiger>): Promise<Tiger> {
    const tiger = await this.findById(id);
    Object.assign(tiger, updateTigerDto);
    return this.tigerRepository.save(tiger);
  }

  async updateStatus(id: string, status: TigerStatus): Promise<Tiger> {
    const tiger = await this.findById(id);
    tiger.status = status;
    return this.tigerRepository.save(tiger);
  }

  async remove(id: string): Promise<void> {
    const tiger = await this.findById(id);
    tiger.isActive = false;
    await this.tigerRepository.save(tiger);
  }
}
