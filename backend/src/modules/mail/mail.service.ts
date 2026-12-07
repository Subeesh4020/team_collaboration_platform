import type { EmailJob } from '@/infrastructure/queue/email.queue';

export interface EmailPublisher { 
    publish(job: EmailJob): Promise<void> 
}

export class MailService {
  constructor(private readonly publisher: EmailPublisher) {}

  sendPasswordReset(p: { templateName: string; to: string; name?: string; resetUrl: string; expiresInMinutes: number; }): Promise<void> {
    return this.publisher.publish({
      template: p.templateName,
      to: p.to,
      data: { name: p.name, url: p.resetUrl, expiresInMinutes: p.expiresInMinutes },
    });
  }
}