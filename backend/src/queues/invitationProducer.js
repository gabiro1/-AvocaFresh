import { Queue } from 'bullmq';
import Redis from 'ioredis';

export const invitationProducerConnectionOptions = {
  connectTimeout: 1500,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  enableReadyCheck: true,
};

export async function enqueueStaffInvitation(job) {
  const connection = new Redis(process.env.REDIS_URL, invitationProducerConnectionOptions);
  const queue = new Queue('email', { connection });
  try {
    return await queue.add(job.name, job.data, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: true,
      removeOnFail: 100,
    });
  } finally {
    await queue.close().catch(() => {});
    connection.disconnect();
  }
}
