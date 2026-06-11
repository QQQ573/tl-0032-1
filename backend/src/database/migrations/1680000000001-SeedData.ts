import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcryptjs';

export class SeedData1680000000001 implements MigrationInterface {
  name = 'SeedData1680000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const hashedPassword = await bcrypt.hash('password123', 10);

    await queryRunner.query(`
      INSERT INTO "users" ("username", "password", "name", "role", "email", "zoo")
      VALUES 
        ('admin', '${hashedPassword}', '系统管理员', 'admin', 'admin@zoo.com', '广州动物园'),
        ('vet1', '${hashedPassword}', '李兽医', 'vet', 'vet1@zoo.com', '广州动物园'),
        ('vet2', '${hashedPassword}', '王兽医', 'vet', 'vet2@zoo.com', '深圳动物园'),
        ('approver1', '${hashedPassword}', '张审批员', 'approver', 'approver1@forestry.gov.cn', '广东省林业局')
    `);

    await queryRunner.query(`
      INSERT INTO "tigers" ("tigerId", "name", "gender", "age", "birthDate", "microchipId", "status", "currentZoo", "breed", "healthRecord")
      VALUES 
        ('TIGER-001', '华南虎-壮壮', 'male', 5, '2019-03-15', 'CHIP-9001234567', 'healthy', '广州动物园', '华南虎亚种', '各项指标正常，已完成年度疫苗接种'),
        ('TIGER-002', '华南虎-美美', 'female', 4, '2020-05-20', 'CHIP-9001234568', 'healthy', '广州动物园', '华南虎亚种', '身体健康，适合繁殖'),
        ('TIGER-003', '华南虎-强强', 'male', 6, '2018-01-10', 'CHIP-9001234569', 'healthy', '深圳动物园', '华南虎亚种', '体型健壮，基因优良'),
        ('TIGER-004', '华南虎-丽丽', 'female', 3, '2021-08-08', 'CHIP-9001234570', 'healthy', '深圳动物园', '华南虎亚种', '年轻健康，繁殖潜力大')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "tigers" WHERE "tigerId" IN ('TIGER-001', 'TIGER-002', 'TIGER-003', 'TIGER-004')`);
    await queryRunner.query(`DELETE FROM "users" WHERE "username" IN ('admin', 'vet1', 'vet2', 'approver1')`);
  }
}
