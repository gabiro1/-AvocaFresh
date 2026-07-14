
import emailWorker from './emailWorker.js';
import logger from '../config/logger.js';

logger.info('Starting workers...');

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, closing workers...');
  await emailWorker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, closing workers...');
  await emailWorker.close();
  process.exit(0);
});
