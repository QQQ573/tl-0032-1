import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tiger } from './tiger.entity';
import { TigerService } from './tiger.service';
import { TigerController } from './tiger.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Tiger])],
  providers: [TigerService],
  controllers: [TigerController],
  exports: [TigerService],
})
export class TigerModule {}
