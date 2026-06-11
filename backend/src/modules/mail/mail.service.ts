import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'localhost',
      port: 1025,
      ignoreTLS: true,
    });
  }

  async sendMail(options: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    from?: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: options.from || '华南虎调运系统 <no-reply@south-china-tiger.local>',
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
    }
  }

  async sendGpsAlert(applicationNo: string, tigerName: string, lastUpdate: Date): Promise<void> {
    const subject = `【告警】调运申请 ${applicationNo} GPS轨迹长时间未更新`;
    const text = `
告警通知：
- 调运申请编号：${applicationNo}
- 老虎名称：${tigerName}
- 最后GPS更新时间：${lastUpdate.toLocaleString('zh-CN')}

请立即检查运输设备状态和老虎安全情况。
    `;

    const html = `
<h2>GPS轨迹超时告警</h2>
<ul>
  <li><strong>调运申请编号：</strong>${applicationNo}</li>
  <li><strong>老虎名称：</strong>${tigerName}</li>
  <li><strong>最后GPS更新时间：</strong>${lastUpdate.toLocaleString('zh-CN')}</li>
</ul>
<p style="color:red;"><strong>请立即检查运输设备状态和老虎安全情况！</strong></p>
    `;

    await this.sendMail({
      to: 'admin@zoo.com, vet1@zoo.com',
      subject,
      text,
      html,
    });
  }

  async sendStatusNotification(
    to: string,
    applicationNo: string,
    status: string,
    tigerName: string,
  ): Promise<void> {
    const statusText = this.getStatusText(status);
    const subject = `调运申请 ${applicationNo} 状态更新：${statusText}`;
    const text = `
状态通知：
- 调运申请编号：${applicationNo}
- 老虎名称：${tigerName}
- 当前状态：${statusText}

请登录系统查看详情。
    `;

    await this.sendMail({
      to,
      subject,
      text,
    });
  }

  private getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      draft: '草稿',
      pending_quarantine: '待检疫',
      pending_approval: '待审批',
      in_transit: '运输中',
      completed: '已完成',
      rejected: '已驳回',
    };
    return statusMap[status] || status;
  }
}
