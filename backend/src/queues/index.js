import { Queue } from 'bullmq';
import { createRedisConnection } from '../config/redis.js';

const connection = createRedisConnection();

export const emailQueue = new Queue('email', { connection });
export const reportQueue = new Queue('report', { connection });
export const exportQueue = new Queue('export', { connection });
export const notificationQueue = new Queue('notification', { connection });
