import { Queue } from 'bullmq';
import IORedis from 'ioredis';

import { env } from '@/config/env';

export interface EmailJob {
    template: string;
    to: string;
    data: { name?: string; url: string, expiresInMinutes: number };
}

// BullMQ workers require maxRetriesPerRequest: null
export const redis = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

export const emailQueue = new Queue<EmailJob>('email', {
  connection: redis,
  defaultJobOptions: {
    attempts: 5,                                         // SMTP down? retry
    backoff: { type: 'exponential', delay: 5_000 },
    removeOnComplete: true,                              // the job holds the reset link, so don't keep it
    removeOnFail: { age: 7 * 24 * 3600 },
  },
});

export const emailPublisher = {
  async publish(job: EmailJob): Promise<void> {
    await emailQueue.add(job.template, job);
  },
};