import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApplicationStatus } from './application-status.enum';
import { Tiger } from '../tiger/tiger.entity';
import { User } from '../user/user.entity';

@Entity('applications')
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  applicationNo: string;

  @Column('uuid')
  tigerId: string;

  @ManyToOne(() => Tiger)
  @JoinColumn({ name: 'tigerId' })
  tiger: Tiger;

  @Column()
  sourceZoo: string;

  @Column()
  targetZoo: string;

  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.DRAFT,
  })
  @Index()
  status: ApplicationStatus;

  @Column('uuid')
  submitterId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'submitterId' })
  submitter: User;

  @Column({ nullable: true })
  vetId: string;

  @Column({ nullable: true, type: 'text' })
  quarantineReport: string;

  @Column({ nullable: true })
  quarantineDate: Date;

  @Column({ nullable: true })
  approverId: string;

  @Column({ nullable: true, type: 'text' })
  approvalComment: string;

  @Column({ nullable: true })
  approvalDate: Date;

  @Column({ nullable: true })
  estimatedDepartureDate: Date;

  @Column({ nullable: true })
  estimatedArrivalDate: Date;

  @Column({ nullable: true })
  actualDepartureDate: Date;

  @Column({ nullable: true })
  actualArrivalDate: Date;

  @Column({ nullable: true, type: 'text' })
  transportVehicle: string;

  @Column({ nullable: true, type: 'text' })
  transporter: string;

  @Column({ nullable: true, type: 'text' })
  purpose: string;

  @Column({ nullable: true, type: 'text' })
  remarks: string;

  @Column({ nullable: true })
  lastGpsUpdate: Date;

  @Column({ default: false })
  gpsAlertSent: boolean;

  @VersionColumn()
  version: number;

  @Column({ nullable: true, type: 'text' })
  rejectReason: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
