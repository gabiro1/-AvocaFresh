import { Worker } from 'bullmq';
import { createRedisConnection } from '../config/redis.js';
import logger from '../config/logger.js';
import { sendStaffInvitationEmail } from '../services/emailProvider.js';
import { handleInvitationDeliveryFailure } from '../services/userService.js';
import { isTerminalJobFailure } from '../jobs/emailJobs.js';

const connection = createRedisConnection();

const emailWorker = new Worker(
  'email',
  async (job) => {
    logger.info({ jobId: job.id, name: job.name }, 'Processing email acknowledgement job');

    switch (job.name) {
      case 'product-request-confirmation':
        await handleProductRequestEmail(job.data);
        break;
      case 'partnership-acknowledgment':
        await handlePartnershipEmail(job.data);
        break;
      case 'staff-invitation':
        await handleStaffInvitation(job.data);
        break;
      default:
        logger.warn({ name: job.name }, 'Unknown email job type');
    }
  },
  {
    connection,
    concurrency: 5,
  }
);

async function handleProductRequestEmail(data) {
  logger.info({ reference: data.reference, to: data.to }, 'Email delivery not configured; recording development acknowledgement');
}

async function handlePartnershipEmail(data) {
  logger.info({ company: data.company, to: data.to }, 'Email delivery not configured; recording development acknowledgement');
}

async function handleStaffInvitation(data) {
  await sendStaffInvitationEmail(data);
  logger.info({ to: data.to, role: data.role }, 'Staff invitation email accepted by email provider');
}

emailWorker.on('completed', (job) => {
  logger.info({ jobId: job.id, name: job.name }, 'Email job completed');
});

emailWorker.on('failed', async (job, err) => {
  logger.error({ jobId: job?.id, name: job?.name, err }, 'Email job failed');
  if (job?.name === 'staff-invitation' && job.data?.invitationId && isTerminalJobFailure(job)) {
    try { await handleInvitationDeliveryFailure(job.data.invitationId, err); }
    catch (lifecycleError) { logger.error({ jobId: job.id, err: lifecycleError }, 'Failed to record terminal invitation delivery failure'); }
  }
});

export default emailWorker;
