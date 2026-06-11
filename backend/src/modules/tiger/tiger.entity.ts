import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum TigerGender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum TigerStatus {
  HEALTHY = 'healthy',
  QUARANTINE = 'quarantine',
  SICK = 'sick',
  IN_TRANSIT = 'in_transit',
}

@Entity('tigers')
export class Tiger {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  tigerId: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: TigerGender,
  })
  gender: TigerGender;

  @Column('int')
  age: number;

  @Column()
  birthDate: Date;

  @Column({ nullable: true })
  microchipId: string;

  @Column({
    type: 'enum',
    enum: TigerStatus,
    default: TigerStatus.HEALTHY,
  })
  status: TigerStatus;

  @Column()
  currentZoo: string;

  @Column({ nullable: true })
  breed: string;

  @Column({ nullable: true, type: 'text' })
  healthRecord: string;

  @Column({ nullable: true })
  lastVetCheck: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
