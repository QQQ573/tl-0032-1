# 华南虎调运管理系统

两家动物园联合繁殖华南虎个体调运管理平台。

## 技术栈

- **前端**: React 18 + TypeScript + Ant Design + Zustand
- **后端**: NestJS + TypeORM + PostgreSQL + Redis
- **存储**: MinIO (对象存储)
- **邮件**: Mailhog (开发环境邮件捕获)
- **文档**: Swagger / OpenAPI

## 功能特性

### 核心业务
- ✅ **角色权限**: 管理员 / 兽医 / 审批员 三种角色
- ✅ **状态机**: 草稿 → 待检疫 → 待审批 → 运输中 → 已完成 / 驳回
- ✅ **重复申请校验**: 同一个体存在进行中申请时禁止重复提交
- ✅ **乐观锁并发控制**: 审批员并发审批冲突时返回最新状态
- ✅ **附件管理**: MinIO 存储 + 签名临时下载链接
- ✅ **GPS轨迹**: 运输中状态录入轨迹点（Mock 接口）
- ✅ **超时告警**: GPS 轨迹 30 分钟未更新触发告警邮件

### 系统特性
- ✅ JWT 认证
- ✅ Swagger API 文档
- ✅ 数据库迁移脚本
- ✅ 50 并发压测脚本

## 快速开始

### 1. 启动基础设施

```bash
docker-compose up -d
```

服务列表：
| 服务 | 地址 | 说明 |
|------|------|------|
| PostgreSQL | localhost:5432 | 数据库 |
| Redis | localhost:6379 | 缓存/队列 |
| MinIO | localhost:9000 / localhost:9001 | 对象存储 (minioadmin/minioadmin123) |
| Mailhog | localhost:1025 / localhost:8025 | 邮件捕获 |

### 2. 初始化数据库

```bash
cd backend
npm install
npm run migration:run
```

### 3. 启动后端服务

```bash
cd backend
npm run start:dev
```

- API 地址: http://localhost:3001
- Swagger 文档: http://localhost:3001/api/docs

### 4. 启动前端服务

```bash
cd frontend
npm install
npm start
```

- 前端地址: http://localhost:3000

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | password123 | 管理员 |
| vet1 | password123 | 兽医 (广州动物园) |
| vet2 | password123 | 兽医 (深圳动物园) |
| approver1 | password123 | 审批员 (林业局) |

## API 文档

启动后端后访问: http://localhost:3001/api/docs

主要接口：

### 认证
- `POST /auth/login` - 用户登录
- `GET /auth/profile` - 获取当前用户信息

### 调运申请
- `GET /applications` - 获取申请列表
- `GET /applications/:id` - 获取申请详情
- `POST /applications` - 创建申请（草稿）
- `POST /applications/:id/submit` - 提交检疫
- `POST /applications/:id/quarantine` - 检疫审批
- `POST /applications/:id/approve` - 审批通过
- `POST /applications/:id/reject` - 驳回申请
- `POST /applications/:id/complete` - 完成调运

### 附件
- `GET /attachments?applicationId=` - 获取附件列表
- `POST /attachments/:applicationId/upload` - 上传附件
- `GET /attachments/:id/download` - 获取下载链接（带签名）

### GPS轨迹
- `POST /gps/track` - 录入GPS轨迹
- `GET /gps/:applicationId/tracks` - 获取轨迹列表
- `POST /gps/:applicationId/mock` - 模拟生成轨迹

## 状态机说明

```
草稿 (draft)
  ↓
待检疫 (pending_quarantine)  ← 兽医操作
  ↓         ↓
待审批 (pending_approval)   驳回 (rejected)  ← 兽医/审批员操作
  ↓         ↓
运输中 (in_transit)        驳回 (rejected)  ← 审批员操作
  ↓
已完成 (completed)
```

## 乐观锁说明

审批接口使用版本号（version）实现乐观锁：

1. 获取申请详情时返回当前 version
2. 审批/驳回操作时必须传入 version
3. 如果 version 不匹配，返回 409 状态码
4. 响应包含最新版本号和状态，供前端刷新

示例响应：
```json
{
  "message": "并发操作冲突，请刷新后重试",
  "currentVersion": 3,
  "status": "pending_approval"
}
```

## 压测说明

使用 Artillery 进行压力测试，模拟 50 并发用户。

### 运行压测

```bash
cd backend
npm run test:stress
```

### 测试场景

| 场景 | 权重 | 说明 |
|------|------|------|
| 用户登录浏览 | 40% | 登录 → 查看列表 → 筛选状态 |
| 创建申请 | 30% | 登录 → 获取老虎 → 创建申请 |
| 审批流程 | 20% | 审批员登录 → 审批申请（并发测试） |
| GPS上报 | 10% | 查询运输中申请 → 批量上报GPS |

### 压测配置

- 预热阶段: 60秒，从 5 并发增长到 50 并发
- 稳定阶段: 120秒，50 并发持续请求
- 冷却阶段: 30秒，逐渐降为 0

## GPS超时告警

- 检查频率: 每 5 分钟
- 超时阈值: 30 分钟未更新 GPS 轨迹
- 告警方式: 邮件通知（Mailhog 捕获）
- 告警接收人: admin@zoo.com, vet1@zoo.com
- 重置逻辑: GPS 恢复更新后自动重置告警状态

查看邮件: http://localhost:8025

## 项目结构

```
tl-0032-1/
├── docker-compose.yml          # 基础设施
├── backend/                    # NestJS 后端
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── database/           # 数据库迁移
│   │   └── modules/
│   │       ├── auth/           # 认证模块
│   │       ├── user/           # 用户模块
│   │       ├── tiger/          # 老虎管理
│   │       ├── application/    # 调运申请
│   │       ├── attachment/     # 附件管理
│   │       ├── gps/            # GPS轨迹
│   │       ├── mail/           # 邮件服务
│   │       └── minio/          # MinIO服务
│   └── tests/
│       └── stress/             # 压测脚本
└── frontend/                   # React 前端
    ├── src/
    │   ├── pages/              # 页面组件
    │   ├── layouts/            # 布局组件
    │   ├── services/           # API服务
    │   └── store/              # 状态管理
    └── public/
```

## 数据库表结构

### users - 用户表
- id (uuid, PK)
- username (唯一)
- password
- name
- role (enum: admin/vet/approver)
- email, phone, zoo

### tigers - 老虎表
- id (uuid, PK)
- tigerId (唯一编号)
- name, gender, age
- status (healthy/quarantine/sick/in_transit)
- currentZoo

### applications - 调运申请表
- id (uuid, PK)
- applicationNo (唯一申请号)
- tigerId (外键)
- sourceZoo, targetZoo
- status (状态机)
- submitterId, vetId, approverId
- version (乐观锁版本号)
- lastGpsUpdate, gpsAlertSent

### attachments - 附件表
- id (uuid, PK)
- applicationId (外键)
- fileName, originalName, mimeType, size
- bucketName, objectKey

### gps_tracks - GPS轨迹表
- id (uuid, PK)
- applicationId (外键)
- latitude, longitude, altitude, speed
- timestamp
