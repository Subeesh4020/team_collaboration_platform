import { emailPublisher } from '@/infrastructure/queue/email.queue';
import { MailService } from './mail.service';

export function createMailModule() {
    return { service: new MailService(emailPublisher) };
}
export type { MailService } from './mail.service';