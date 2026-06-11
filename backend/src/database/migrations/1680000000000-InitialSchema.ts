import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1680000000000 implements MigrationInterface {
  name = 'InitialSchema1680000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."user_role_enum" AS ENUM('admin', 'vet', 'approver')
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "username" character varying NOT NULL,
        "password" character varying NOT NULL,
        "name" character varying NOT NULL,
        "role" "public"."user_role_enum" NOT NULL DEFAULT 'vet',
        "email" character varying,
        "phone" character varying,
        "zoo" character varying,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_fe0bb3f6520ee0469504521e71" ON "users" ("username")
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."tiger_gender_enum" AS ENUM('male', 'female')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."tiger_status_enum" AS ENUM('healthy', 'quarantine', 'sick', 'in_transit')
    `);

    await queryRunner.query(`
      CREATE TABLE "tigers" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tigerId" character varying NOT NULL,
        "name" character varying NOT NULL,
        "gender" "public"."tiger_gender_enum" NOT NULL,
        "age" integer NOT NULL,
        "birthDate" TIMESTAMP NOT NULL,
        "microchipId" character varying,
        "status" "public"."tiger_status_enum" NOT NULL DEFAULT 'healthy',
        "currentZoo" character varying NOT NULL,
        "breed" character varying,
        "healthRecord" text,
        "lastVetCheck" TIMESTAMP,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ff1564e4dcc7dd3f8e9f2b1c82b" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_9a8e8a3d7f8c5e1d0a2b3c4d5e6" ON "tigers" ("tigerId")
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."application_status_enum" AS ENUM(
        'draft', 'pending_quarantine', 'pending_approval', 
        'in_transit', 'completed', 'rejected'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "applications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "applicationNo" character varying NOT NULL,
        "tigerId" uuid NOT NULL,
        "sourceZoo" character varying NOT NULL,
        "targetZoo" character varying NOT NULL,
        "status" "public"."application_status_enum" NOT NULL DEFAULT 'draft',
        "submitterId" uuid NOT NULL,
        "vetId" character varying,
        "quarantineReport" text,
        "quarantineDate" TIMESTAMP,
        "approverId" character varying,
        "approvalComment" text,
        "approvalDate" TIMESTAMP,
        "estimatedDepartureDate" TIMESTAMP,
        "estimatedArrivalDate" TIMESTAMP,
        "actualDepartureDate" TIMESTAMP,
        "actualArrivalDate" TIMESTAMP,
        "transportVehicle" text,
        "transporter" text,
        "purpose" text,
        "remarks" text,
        "lastGpsUpdate" TIMESTAMP,
        "gpsAlertSent" boolean NOT NULL DEFAULT false,
        "version" integer NOT NULL,
        "rejectReason" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_938c0a27255637bde919591888f" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_application_no" ON "applications" ("applicationNo")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_application_status" ON "applications" ("status")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_application_tiger" ON "applications" ("tigerId")
    `);

    await queryRunner.query(`
      CREATE TABLE "attachments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "applicationId" uuid NOT NULL,
        "fileName" character varying NOT NULL,
        "originalName" character varying NOT NULL,
        "mimeType" character varying NOT NULL,
        "size" integer NOT NULL,
        "bucketName" character varying NOT NULL,
        "objectKey" character varying NOT NULL,
        "uploadedBy" character varying,
        "category" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_5e1f050bcff31e334bb04974607" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_attachment_application" ON "attachments" ("applicationId")
    `);

    await queryRunner.query(`
      CREATE TABLE "gps_tracks" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "applicationId" uuid NOT NULL,
        "latitude" numeric(10,7) NOT NULL,
        "longitude" numeric(10,7) NOT NULL,
        "altitude" integer,
        "speed" integer,
        "heading" integer,
        "satelliteCount" integer,
        "rawData" text,
        "timestamp" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_gps_tracks_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_gps_application" ON "gps_tracks" ("applicationId")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_gps_timestamp" ON "gps_tracks" ("timestamp")
    `);

    await queryRunner.query(`
      ALTER TABLE "applications" ADD CONSTRAINT "FK_application_tiger" 
      FOREIGN KEY ("tigerId") REFERENCES "tigers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "applications" ADD CONSTRAINT "FK_application_submitter" 
      FOREIGN KEY ("submitterId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "attachments" ADD CONSTRAINT "FK_attachment_application" 
      FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "gps_tracks" ADD CONSTRAINT "FK_gps_application" 
      FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "gps_tracks" DROP CONSTRAINT "FK_gps_application"`);
    await queryRunner.query(`ALTER TABLE "attachments" DROP CONSTRAINT "FK_attachment_application"`);
    await queryRunner.query(`ALTER TABLE "applications" DROP CONSTRAINT "FK_application_submitter"`);
    await queryRunner.query(`ALTER TABLE "applications" DROP CONSTRAINT "FK_application_tiger"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_gps_timestamp"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_gps_application"`);
    await queryRunner.query(`DROP TABLE "gps_tracks"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_attachment_application"`);
    await queryRunner.query(`DROP TABLE "attachments"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_application_tiger"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_application_status"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_application_no"`);
    await queryRunner.query(`DROP TABLE "applications"`);
    await queryRunner.query(`DROP TYPE "public"."application_status_enum"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_9a8e8a3d7f8c5e1d0a2b3c4d5e6"`);
    await queryRunner.query(`DROP TABLE "tigers"`);
    await queryRunner.query(`DROP TYPE "public"."tiger_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."tiger_gender_enum"`);

    await queryRunner.query(`DROP INDEX "public"."IDX_fe0bb3f6520ee0469504521e71"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."user_role_enum"`);
  }
}
