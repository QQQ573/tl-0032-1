import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Application } from '../application/application.entity';

@Entity('gps_tracks')
export class GpsTrack {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @Index()
  applicationId: string;

  @ManyToOne(() => Application, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'applicationId' })
  application: Application;

  @Column('decimal', { precision: 10, scale: 7 })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 7 })
  longitude: number;

  @Column({ nullable: true })
  altitude: number;

  @Column({ nullable: true })
  speed: number;

  @Column({ nullable: true })
  heading: number;

  @Column({ nullable: true })
  satelliteCount: number;

  @Column({ nullable: true, type: 'text' })
  rawData: string;

  @CreateDateColumn()
  @Index()
  timestamp: Date;
}
