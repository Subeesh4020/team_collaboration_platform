import { Worker } from 'bullmq';

import { env } from '@/config/env';
import { 
    renderResetPasswordEmail,
    renderVerifyEmail
} from '@/infrastructure/email/templates';
import { transport } from '@/infrastructure/email/transport';
import { redis, type EmailJob } from '@/infrastructure/queue/email.queue';
import { logger } from '@/shared/logger';

const worker = new Worker<EmailJob>(
  'email',
  async (job) => {
    if(job.name === 'reset-password') {
        const { subject, html, text } = renderResetPasswordEmail(job.data);
        await transport.sendMail({ from: env.MAIL_FROM, to: job.data.to, subject, html, text });
    } else if(job.name === 'verify-email') {
        const { subject, html, text } = renderVerifyEmail(job.data);
        await transport.sendMail({ from: env.MAIL_FROM, to: job.data.to, subject, html, text });
    }
  },
  { connection: redis, concurrency: 5 },
);

worker.on('completed', (job) => logger.info({ jobId: job.id }, 'email sent'));
worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'email failed'));

const shutdown = async () => { await worker.close(); process.exit(0); };
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);